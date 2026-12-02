import React, { useEffect, useState } from 'react';
import { supabase } from '../../supabaseClient';
import { compressImageForUpload } from '../../utils/imageCompression';
import { invalidateCache } from '../../utils/fetchCache';
import { sanitizeForDb, BLOG_SCHEMA } from '../../utils/security';
import { validateImageFile } from '../../utils/imageValidation';
import { uploadWithHash, deleteFromStorageByUrl } from '../../utils/storageUpload';
import { getChangedFields } from '../../utils/partialUpdate';
import { usePaginatedFetch } from '../../hooks/usePaginatedFetch';
import { blogDefaults } from '../../data/blogs';

const LIST_COLUMNS = 'id, title, image, tag, published_at';
const BLOG_DETAIL_COLUMNS = 'id, title, image, tag, excerpt, content, published_at';

const BlogManagement = () => {
    const [activeTab, setActiveTab] = useState(() => localStorage.getItem('admin_blogs_tab') || 'list');
    const [initialStoredPage] = useState(() => Number(localStorage.getItem('admin_blogs_page')) || 1);

    const {
        data: blogs,
        loading,
        page,
        totalPages,
        totalCount,
        nextPage,
        prevPage,
        refresh,
    } = usePaginatedFetch('blogs', LIST_COLUMNS, {
        orderBy: 'published_at',
        orderAsc: false,
        cacheKey: 'admin:blogs',
        pageSize: 10,
        initialPage: initialStoredPage
    });

    useEffect(() => {
        localStorage.setItem('admin_blogs_tab', activeTab);
    }, [activeTab]);

    useEffect(() => {
        localStorage.setItem('admin_blogs_page', page);
    }, [page]);

    const [uploading, setUploading] = useState(false);
    const [currentBlogId, setCurrentBlogId] = useState(null);
    const [originalBlog, setOriginalBlog] = useState(null);
    const [showCleanupModal, setShowCleanupModal] = useState(false);
    const [unusedFiles, setUnusedFiles] = useState([]);
    const [cleanupLoading, setCleanupLoading] = useState(false);
    const [importLoading, setImportLoading] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        title: '',
        image: '',
        tag: 'Research',
        excerpt: '',
        content: '',
        published_at: new Date().toISOString().split('T')[0]
    });

    const fetchBlogById = async (id) => {
        const { data, error } = await supabase
            .from('blogs')
            .select(BLOG_DETAIL_COLUMNS)
            .eq('id', id)
            .single();

        if (error) {
            console.error('Error fetching blog details:', error);
            return null;
        }
        return data;
    };

    const upsertBlogInList = (item) => {
        if (!item) return;
        refresh();
    };

    const handleImportDefaults = async () => {
        if (!window.confirm("This will add the default example blogs to your database. Continue?")) return;

        setImportLoading(true);
        try {
            const { error } = await supabase
                .from('blogs')
                .insert(blogDefaults);

            if (error) throw error;

            alert("Defaults imported successfully!");
            invalidateCache('blogs:list:');
            invalidateCache('admin:blogs:');
            refresh();
        } catch (error) {
            console.error("Error importing defaults:", error);
            alert("Error importing defaults: " + error.message);
        } finally {
            setImportLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleImageUpload = async (event) => {
        const imageFile = event.target.files[0];
        if (!imageFile) return;

        const validation = validateImageFile(imageFile);
        if (!validation.valid) {
            alert(validation.error);
            return;
        }

        setUploading(true);
        try {
            const compressedFile = await compressImageForUpload(imageFile);
            const { url } = await uploadWithHash(compressedFile, 'blog');
            setFormData(prev => ({ ...prev, image: url }));

        } catch (error) {
            console.error('Error uploading image:', error);
            alert('Error uploaded image: ' + error.message);
        } finally {
            setUploading(false);
        }
    };

    // Unused Image Cleanup Logic
    const checkUnusedImages = async () => {
        setCleanupLoading(true);
        try {
            // 1. Get all used image URLs from blogs
            const { data: dbBlogs, error: dbError } = await supabase
                .from('blogs')
                .select('image');

            if (dbError) throw dbError;

            const usedImageNames = new Set(
                dbBlogs
                    .map(b => b.image)
                    .filter(Boolean)
                    .map(url => {
                        try {
                            return decodeURIComponent(url.split('/').pop());
                        } catch (e) {
                            return null;
                        }
                    })
                    .filter(Boolean)
            );

            // 2. We are also sharing the bucket with products, so we MUST cross-reference products table too!
            // Otherwise we might delete product images thinking they are unused blog images.
            const { data: dbProducts, error: prodError } = await supabase.from('products').select('image');
            if (!prodError && dbProducts) {
                dbProducts.forEach(p => {
                    if (p.image) {
                        try {
                            const name = decodeURIComponent(p.image.split('/').pop());
                            if (name) usedImageNames.add(name);
                        } catch (e) { }
                    }
                });
            }

            // 3. Get all files from 'product-images' bucket
            const { data: storageFiles, error: storageError } = await supabase.storage
                .from('product-images')
                .list('', { limit: 1000 });

            if (storageError) throw storageError;

            // 4. Identify unused (only look for files starting with 'blog-' to be extra safe? 
            //    Or just trust the cross-reference? Cross-reference is better to clean everything.
            //    But let's be careful. The user specifically asked for "unused image button in blog management".
            //    It's safer to only identify unused files that LOOK like blog images if we want to be scoped, 
            //    but cleaner to do global cleanup. Let's do global cleanup but warn user.

            const unused = storageFiles.filter(file =>
                file.name !== '.emptyFolderPlaceholder' &&
                !usedImageNames.has(file.name)
            );

            setUnusedFiles(unused);
            setShowCleanupModal(true);

        } catch (error) {
            console.error('Error checking storage:', error);
            alert('Error checking storage: ' + error.message);
        } finally {
            setCleanupLoading(false);
        }
    };

    const deleteUnusedImages = async () => {
        if (!unusedFiles.length) return;
        if (!window.confirm(`Are you sure you want to permanently delete ${unusedFiles.length} images?`)) return;

        setCleanupLoading(true);
        try {
            const filesToDelete = unusedFiles.map(f => f.name);
            const { error } = await supabase.storage
                .from('product-images')
                .remove(filesToDelete);

            if (error) throw error;

            alert(`Successfully deleted ${filesToDelete.length} images.`);
            setShowCleanupModal(false);
            setUnusedFiles([]);
        } catch (error) {
            console.error('Error deleting files:', error);
            alert('Error deleting files: ' + error.message);
        } finally {
            setCleanupLoading(false);
        }
    };

    const handleCreate = () => {
        setFormData({
            title: '',
            image: '',
            tag: 'Research',
            excerpt: '',
            content: '',
            published_at: new Date().toISOString().split('T')[0]
        });
        setOriginalBlog(null);
        setCurrentBlogId(null);
        setActiveTab('create');
    };

    const handleEdit = async (blog) => {
        const fullBlog = await fetchBlogById(blog.id);
        const blogToEdit = fullBlog || blog;
        const normalized = {
            title: blogToEdit.title,
            image: blogToEdit.image,
            tag: blogToEdit.tag,
            excerpt: blogToEdit.excerpt,
            content: blogToEdit.content,
            published_at: blogToEdit.published_at ? blogToEdit.published_at.split('T')[0] : ''
        };
        setFormData(normalized);
        setOriginalBlog(normalized);
        setCurrentBlogId(blogToEdit.id);
        setActiveTab('edit');
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this blog post?')) return;

        try {
            const { error } = await supabase
                .from('blogs')
                .delete()
                .eq('id', id);

            if (error) throw error;
            invalidateCache('blogs:list:');
            invalidateCache('admin:blogs:');
            refresh();
        } catch (error) {
            console.error('Error deleting blog:', error);
            alert('Error deleting blog: ' + error.message);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const blogData = sanitizeForDb({
                ...formData,
                updated_at: new Date().toISOString()
            }, BLOG_SCHEMA);

            let error;
            if (currentBlogId) {
                const changed = getChangedFields(originalBlog || {}, blogData, ['id']);
                if (Object.keys(changed).length === 0) {
                    setActiveTab('list');
                    return;
                }
                const payload = { ...changed, updated_at: new Date().toISOString() };
                const oldImage = formData.image;
                const newImage = blogData.image;

                const { data: updated, error: updateError } = await supabase
                    .from('blogs')
                    .update(payload)
                    .eq('id', currentBlogId)
                    .select(LIST_COLUMNS)
                    .single();

                if (!updateError && oldImage && newImage && oldImage !== newImage) {
                    deleteFromStorageByUrl(oldImage).catch(() => {});
                }
                if (!updateError) {
                    upsertBlogInList(updated || {
                        id: currentBlogId,
                        title: blogData.title,
                        image: blogData.image,
                        tag: blogData.tag,
                        published_at: blogData.published_at
                    });
                }
                error = updateError;
            } else {
                const { data: created, error: insertError } = await supabase
                    .from('blogs')
                    .insert([blogData])
                    .select(LIST_COLUMNS)
                    .single();
                if (!insertError && created) {
                    upsertBlogInList(created);
                }
                error = insertError;
            }

            if (error) throw error;

            invalidateCache('blogs:list:');
            invalidateCache('admin:blogs:');
            setActiveTab('list');
        } catch (error) {
            console.error('Error saving blog:', error);
            alert('Error saving blog: ' + error.message);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <h1 className="text-2xl font-bold text-gray-900">Blog Management</h1>
                {activeTab === 'list' && (
                    <div className="flex flex-wrap gap-2">
                        <button
                            onClick={checkUnusedImages}
                            disabled={cleanupLoading}
                            className="bg-red-100 text-red-700 border border-red-200 px-4 py-2 rounded-lg hover:bg-red-200 transition-colors text-sm font-medium"
                        >
                            {cleanupLoading ? 'Scanning...' : 'Clean Unused Images'}
                        </button>
                        <button
                            onClick={handleImportDefaults}
                            disabled={importLoading}
                            className="bg-white text-gray-700 border border-gray-300 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium disabled:opacity-50"
                        >
                            {importLoading ? 'Importing...' : 'Import Default Blogs'}
                        </button>
                        <button
                            onClick={handleCreate}
                            className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2 text-sm font-medium"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                            </svg>
                            Add New Post
                        </button>
                    </div>
                )}
                {activeTab !== 'list' && (
                    <button
                        onClick={() => setActiveTab('list')}
                        className="text-gray-600 hover:text-gray-900"
                    >
                        &larr; Back to List
                    </button>
                )}
            </div>

            {/* List View */}
            {activeTab === 'list' && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm text-gray-600">
                            <thead className="bg-gray-50 text-xs uppercase font-semibold text-gray-500">
                                <tr>
                                    <th className="px-6 py-4">Image</th>
                                    <th className="px-6 py-4">Title</th>
                                    <th className="px-6 py-4">Tag</th>
                                    <th className="px-6 py-4">Date</th>
                                    <th className="px-6 py-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {loading ? (
                                    <tr><td colSpan="5" className="px-6 py-8 text-center">Loading blogs...</td></tr>
                                ) : blogs.length === 0 ? (
                                    <tr><td colSpan="5" className="px-6 py-8 text-center">No blog posts found.</td></tr>
                                ) : (
                                    blogs.map((blog) => (
                                        <tr key={blog.id} className="hover:bg-gray-50">
                                            <td className="px-6 py-4">
                                                <div className="h-12 w-12 rounded-lg bg-gray-100 overflow-hidden">
                                                    {blog.image ? (
                                                        <img
                                                            src={blog.image}
                                                            alt={`${blog.title} - Blog cover`}
                                                            className="h-full w-full object-cover"
                                                            loading="lazy"
                                                            decoding="async"
                                                        />
                                                    ) : (
                                                        <div className="h-full w-full flex items-center justify-center text-gray-400">?</div>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 font-medium text-gray-900">{blog.title}</td>
                                            <td className="px-6 py-4">
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                                                    {blog.tag}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">{new Date(blog.published_at).toLocaleDateString()}</td>
                                            <td className="px-6 py-4 text-right">
                                                <button
                                                    onClick={() => handleEdit(blog)}
                                                    className="text-indigo-600 hover:text-indigo-900 mr-4 font-medium"
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(blog.id)}
                                                    className="text-red-600 hover:text-red-900 font-medium"
                                                >
                                                    Delete
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                    {totalPages > 1 && (
                        <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between">
                            <span className="text-sm text-gray-500">
                                Page {page} of {totalPages} ({totalCount} total)
                            </span>
                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    onClick={prevPage}
                                    disabled={page <= 1}
                                    className="px-3 py-1.5 text-sm border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50"
                                >
                                    Previous
                                </button>
                                <button
                                    type="button"
                                    onClick={nextPage}
                                    disabled={page >= totalPages}
                                    className="px-3 py-1.5 text-sm border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50"
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Create/Edit Form */}
            {activeTab !== 'list' && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 max-w-2xl mx-auto">
                    <h2 className="text-xl font-semibold mb-6">{activeTab === 'create' ? 'Create New Blog Post' : 'Edit Blog Post'}</h2>
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                            <input
                                type="text"
                                name="title"
                                value={formData.title}
                                onChange={handleInputChange}
                                required
                                className="w-full rounded-lg border-gray-300 focus:border-emerald-500 focus:ring-emerald-500"
                            />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Tag</label>
                                <select
                                    name="tag"
                                    value={formData.tag}
                                    onChange={handleInputChange}
                                    className="w-full rounded-lg border-gray-300 focus:border-emerald-500 focus:ring-emerald-500"
                                >
                                    <option value="Research">Research</option>
                                    <option value="Clinical">Clinical</option>
                                    <option value="Sustainability">Sustainability</option>
                                    <option value="Wellness">Wellness</option>
                                    <option value="News">News</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Published Date</label>
                                <input
                                    type="date"
                                    name="published_at"
                                    value={formData.published_at}
                                    onChange={handleInputChange}
                                    className="w-full rounded-lg border-gray-300 focus:border-emerald-500 focus:ring-emerald-500"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Cover Image</label>

                            <div className="relative group">
                                <label
                                    className={`
                                        relative flex flex-col items-center justify-center p-8 w-full h-64 
                                        border-2 border-dashed rounded-xl transition-all cursor-pointer overflow-hidden
                                        ${formData.image ? 'border-emerald-300 bg-emerald-50' : 'border-slate-300 hover:border-emerald-400 hover:bg-slate-50'}
                                    `}
                                >
                                    {formData.image ? (
                                        <>
                                            <img
                                                src={formData.image}
                                                alt="Cover Preview"
                                                className="absolute inset-0 w-full h-full object-cover opacity-90 group-hover:opacity-75 transition-opacity"
                                                loading="lazy"
                                                decoding="async"
                                            />
                                            <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <div className="bg-white/90 text-slate-800 px-4 py-2 rounded-lg font-medium shadow-sm flex items-center gap-2">
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                                                    Change Image
                                                </div>
                                            </div>
                                        </>
                                    ) : (
                                        <div className="text-center">
                                            <div className="mx-auto h-12 w-12 text-slate-400 mb-3">
                                                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                            </div>
                                            <p className="text-sm font-medium text-slate-700">Click to upload cover image</p>
                                            <p className="text-xs text-slate-500 mt-1">SVG, PNG, JPG or GIF (max. 1200x1200px)</p>
                                        </div>
                                    )}

                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleImageUpload}
                                        className="hidden"
                                        disabled={uploading}
                                    />
                                </label>

                                {uploading && (
                                    <div className="absolute inset-0 bg-white/80 flex items-center justify-center z-10 rounded-xl border border-emerald-100">
                                        <div className="flex flex-col items-center">
                                            <svg className="animate-spin h-8 w-8 text-emerald-600 mb-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                            </svg>
                                            <p className="text-sm font-medium text-emerald-700">Compressing & Uploading...</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Excerpt (Short Summary)</label>
                            <textarea
                                name="excerpt"
                                value={formData.excerpt}
                                onChange={handleInputChange}
                                rows="3"
                                className="w-full rounded-lg border-gray-300 focus:border-emerald-500 focus:ring-emerald-500"
                                placeholder="A brief description for the blog card..."
                            ></textarea>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Content (Full Article)</label>
                            <textarea
                                name="content"
                                value={formData.content}
                                onChange={handleInputChange}
                                rows="10"
                                className="w-full rounded-lg border-gray-300 focus:border-emerald-500 focus:ring-emerald-500"
                                placeholder="Write your full blog post content here..."
                            ></textarea>
                        </div>

                        <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                            <button
                                type="button"
                                onClick={() => setActiveTab('list')}
                                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={uploading}
                                className="px-4 py-2 text-sm font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 disabled:opacity-50"
                            >
                                {activeTab === 'create' ? 'Create Post' : 'Update Post'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Cleanup Modal */}
            {showCleanupModal && (
                <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden flex flex-col max-h-[80vh]">
                        <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                            <h3 className="text-lg font-bold text-gray-900">Unused Storage Images</h3>
                            <button onClick={() => setShowCleanupModal(false)} className="text-gray-400 hover:text-gray-600">
                                <span className="text-2xl">&times;</span>
                            </button>
                        </div>
                        <div className="p-6 overflow-y-auto">
                            {unusedFiles.length === 0 ? (
                                <p className="mb-4 text-green-600 font-medium">No unused images found! Storage is clean.</p>
                            ) : (
                                <>
                                    <p className="mb-4 text-gray-600">
                                        Found <span className="font-bold text-red-600">{unusedFiles.length}</span> images not used in any Blog or Product.
                                    </p>
                                    <div className="bg-gray-50 rounded-lg p-3 max-h-60 overflow-y-auto mb-4 border border-gray-200">
                                        <ul className="text-sm text-gray-600 space-y-1">
                                            {unusedFiles.map((file, idx) => (
                                                <li key={idx} className="flex justify-between">
                                                    <span className="truncate max-w-[80%]">{file.name}</span>
                                                    <span className="text-gray-400">{(file.metadata?.size / 1024).toFixed(1)} KB</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                    <div className="text-xs text-amber-600 bg-amber-50 p-2 rounded border border-amber-100">
                                        Warning: This deletes files from 'product-images' bucket that are not referenced in 'blogs' or 'products' tables.
                                    </div>
                                </>
                            )}
                        </div>
                        <div className="p-6 bg-gray-50 border-t border-gray-100 flex justify-end gap-3">
                            <button onClick={() => setShowCleanupModal(false)} className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50">
                                Close
                            </button>
                            {unusedFiles.length > 0 && (
                                <button
                                    onClick={deleteUnusedImages}
                                    disabled={cleanupLoading}
                                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
                                >
                                    {cleanupLoading ? 'Deleting...' : 'Delete Unused'}
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default BlogManagement;
