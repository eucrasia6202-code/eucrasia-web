
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '../../supabaseClient';
import { doctorProducts } from '../../data/doctorProducts';
import { kits } from '../../data/kits';
import { compressImageForUpload, compressCarouselImageForUpload } from '../../utils/imageCompression';
import { invalidateCache } from '../../utils/fetchCache';
import { sanitizeForDb, PRODUCT_SCHEMA } from '../../utils/security';
import { validateImageFile } from '../../utils/imageValidation';
import { uploadWithHash, deleteFromStorageByUrl } from '../../utils/storageUpload';
import { getChangedFields } from '../../utils/partialUpdate';
import { getOptimizedImageUrl } from '../../utils/imageUrl';
import { usePaginatedFetch } from '../../hooks/usePaginatedFetch';
import { displayPrice } from '../../utils/priceUtils';
import TherapeuticIndexEditor from '../../components/TherapeuticIndexEditor';
import {
    buildTiTabs,
    cleanTherapeuticIndex,
    emptyTherapeuticIndex,
    fetchSavedTherapeuticIndex,
    getDefaultTherapeuticIndex,
    getMissingStandardSections,
    hasTherapeuticIndex,
    syncDefaultTherapeuticIndex,
} from '../../utils/therapeuticIndex';

const RequiredMark = () => <span className="text-red-500 ml-0.5" aria-hidden="true">*</span>;

const LIST_COLUMNS = 'id, title, image, carouselImages, category, type, price, weight, stock, description, benefits, dosage, details, expandable, therapeutic_index';

const FORM_SECTIONS = [
    { id: 'pm-basics', label: 'Basics' },
    { id: 'pm-media', label: 'Media' },
    { id: 'pm-pricing', label: 'Pricing' },
    { id: 'pm-content', label: 'Content' },
    { id: 'pm-ti', label: 'Therapeutic Index' },
];

const FormSection = ({ id, title, description, children }) => (
    <section id={id} className="scroll-mt-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4">
            <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
            {description && <p className="mt-0.5 text-xs text-slate-500">{description}</p>}
        </div>
        <div className="space-y-5">{children}</div>
    </section>
);

const getTiStatus = (ti) => {
    if (!hasTherapeuticIndex(ti)) return { state: 'none', tabs: 0, missing: [] };
    const missing = getMissingStandardSections(ti).map((m) => m.heading);
    return { state: missing.length ? 'partial' : 'complete', tabs: buildTiTabs(ti.sections).length, missing };
};

const TiStatusBadge = ({ ti }) => {
    const status = getTiStatus(ti);
    if (status.state === 'none') {
        return (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 ring-1 ring-inset ring-slate-200">
                <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                No Therapeutic Index
            </span>
        );
    }
    if (status.state === 'partial') {
        return (
            <span
                className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800 ring-1 ring-inset ring-amber-200"
                title={`Missing: ${status.missing.join(', ')}`}
            >
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                Therapeutic Index · missing {status.missing.join(', ')}
            </span>
        );
    }
    return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800 ring-1 ring-inset ring-emerald-200">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Therapeutic Index · {status.tabs} tabs
        </span>
    );
};

/** Keeps dashboard-edited Therapeutic Index content when doctor products are re-seeded. */
const fetchExistingTiMap = async () => {
    const { data } = await supabase.from('products').select('id, therapeutic_index').eq('type', 'doctor');
    return new Map((data || []).filter((r) => hasTherapeuticIndex(r.therapeutic_index)).map((r) => [r.id, r.therapeutic_index]));
};

const ProductManagement = () => {
    // Persist View State
    const [activeTab, setActiveTab] = useState(() => localStorage.getItem('admin_products_tab') || 'doctor');
    const [filterCategory, setFilterCategory] = useState(() => localStorage.getItem('admin_products_category') || 'All');
    const [lastPage, setLastPage] = useState(() => Number(localStorage.getItem(`admin_products_page_${activeTab}`)) || 1);

    const {
        data: products,
        loading,
        page,
        totalPages,
        totalCount,
        nextPage,
        prevPage,
        refresh,
        setPage,
        error: fetchError
    } = usePaginatedFetch('products', LIST_COLUMNS, {
        orderBy: 'title',
        orderAsc: true,
        filter: { type: activeTab },
        cacheKey: `admin:products:${activeTab}`,
        disableCache: true,
        pageSize: 10,
        debounceMs: 300,
        initialPage: lastPage
    });

    // Save state changes
    useEffect(() => {
        localStorage.setItem('admin_products_tab', activeTab);
    }, [activeTab]);

    useEffect(() => {
        localStorage.setItem(`admin_products_page_${activeTab}`, page);
    }, [page, activeTab]);

    useEffect(() => {
        localStorage.setItem('admin_products_category', filterCategory);
    }, [filterCategory]);

    const [uploading, setUploading] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [currentProduct, setCurrentProduct] = useState(null);
    const [showCleanupModal, setShowCleanupModal] = useState(false);
    const [unusedFiles, setUnusedFiles] = useState([]);
    const [cleanupLoading, setCleanupLoading] = useState(false);
    const [tiStats, setTiStats] = useState(null);
    const [tiSyncing, setTiSyncing] = useState(false);
    const [notice, setNotice] = useState(null);
    const [menuOpen, setMenuOpen] = useState(false);
    const [scrollTarget, setScrollTarget] = useState(null);
    const menuRef = useRef(null);

    const loadTiStats = useCallback(async () => {
        const { data, error } = await supabase.from('products').select('id, type, therapeutic_index');
        if (error) return;
        const stats = { doctor: 0, kit: 0, complete: 0, partial: 0, none: 0 };
        (data || []).forEach((row) => {
            const isDoctor = (row.type || 'doctor') === 'doctor';
            if (isDoctor) {
                stats.doctor += 1;
                stats[getTiStatus(row.therapeutic_index).state] += 1;
            } else {
                stats.kit += 1;
            }
        });
        setTiStats(stats);
    }, []);

    const runTiSync = async ({ silent = false } = {}) => {
        setTiSyncing(true);
        try {
            const { synced, failed } = await syncDefaultTherapeuticIndex();
            if (synced.length) {
                invalidateCache('products:');
                refresh();
            }
            if (failed.length) {
                setNotice({ tone: 'error', text: `Could not sync Therapeutic Index for: ${failed.join(', ')}.` });
            } else if (synced.length) {
                setNotice({ tone: 'success', text: `Therapeutic Index synced to ${synced.length} product${synced.length === 1 ? '' : 's'}.` });
            } else if (!silent) {
                setNotice({ tone: 'success', text: 'All Therapeutic Index content is already saved in the database.' });
            }
        } catch (err) {
            setNotice({ tone: 'error', text: `Therapeutic Index sync failed: ${err.message}` });
        } finally {
            setTiSyncing(false);
            loadTiStats();
        }
    };

    useEffect(() => {
        runTiSync({ silent: true });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        if (!notice) return;
        const t = setTimeout(() => setNotice(null), 6000);
        return () => clearTimeout(t);
    }, [notice]);

    useEffect(() => {
        if (!menuOpen) return;
        const close = (e) => { if (!menuRef.current?.contains(e.target)) setMenuOpen(false); };
        document.addEventListener('mousedown', close);
        return () => document.removeEventListener('mousedown', close);
    }, [menuOpen]);

    useEffect(() => {
        if (!showModal || !scrollTarget) return;
        requestAnimationFrame(() => document.getElementById(scrollTarget)?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
        setScrollTarget(null);
    }, [showModal, scrollTarget]);

    const [formData, setFormData] = useState({
        id: '',
        title: '',
        image: '',
        carouselImages: [],
        category: '',
        type: 'doctor',
        description: '',
        benefits: '',
        dosage: '',
        price: '',
        priceAmount: '',
        priceQty: '',
        weight: '',
        details: [],
        expandable: [],
        stock: 100,
        therapeutic_index: emptyTherapeuticIndex()
    });

    const fetchProductById = async (id) => {
        const { data, error } = await supabase
            .from('products')
            .select(LIST_COLUMNS)
            .eq('id', id)
            .single();

        if (error) {
            console.error('Error fetching product details:', error);
            return null;
        }
        return data;
    };

    const upsertProductInList = (item) => {
        if (!item) return;
        refresh();
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handlePriceBlur = () => {
        // no-op: price is built from priceAmount + priceQty on submit
    };

    const updateDetails = (index, field, value) => {
        setFormData(prev => {
            const next = [...(prev.details || [])];
            if (!next[index]) next[index] = { title: '', content: '' };
            next[index] = { ...next[index], [field]: value };
            return { ...prev, details: next };
        });
    };

    const addDetail = () => {
        setFormData(prev => ({ ...prev, details: [...(prev.details || []), { title: '', content: '' }] }));
    };

    const removeDetail = (index) => {
        setFormData(prev => ({ ...prev, details: (prev.details || []).filter((_, i) => i !== index) }));
    };

    const updateExpandable = (index, field, value) => {
        setFormData(prev => {
            const next = [...(prev.expandable || [])];
            if (!next[index]) next[index] = { title: '', summary: '', content: '' };
            next[index] = { ...next[index], [field]: value };
            return { ...prev, expandable: next };
        });
    };

    const addExpandable = () => {
        setFormData(prev => ({ ...prev, expandable: [...(prev.expandable || []), { title: '', summary: '', content: '' }] }));
    };

    const removeExpandable = (index) => {
        setFormData(prev => ({ ...prev, expandable: (prev.expandable || []).filter((_, i) => i !== index) }));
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
            const { url } = await uploadWithHash(compressedFile, 'product');
            setFormData(prev => ({ ...prev, image: url }));

        } catch (error) {
            console.error('Error uploading image:', error);
            alert('Error uploaded image: ' + error.message);
        } finally {
            setUploading(false);
        }
    };

    const handleCarouselImageUpload = async (event, index) => {
        const imageFile = event.target.files[0];
        if (!imageFile) return;

        const validation = validateImageFile(imageFile);
        if (!validation.valid) {
            alert(validation.error);
            return;
        }

        setUploading(true);
        try {
            const compressedFile = await compressCarouselImageForUpload(imageFile);
            const { url } = await uploadWithHash(compressedFile, 'product-carousel');
            
            setFormData(prev => {
                const newCarousel = [...(prev.carouselImages || [])];
                newCarousel[index] = url;
                return { ...prev, carouselImages: newCarousel };
            });
        } catch (error) {
            console.error('Error uploading carousel image:', error);
            alert('Error uploaded image: ' + error.message);
        } finally {
            setUploading(false);
        }
    };
    
    const removeCarouselImage = (index) => {
        setFormData(prev => {
            const newCarousel = [...(prev.carouselImages || [])];
            newCarousel.splice(index, 1);
            return { ...prev, carouselImages: newCarousel };
        });
    };

    const handleEdit = async (product, focusSection = null) => {
        setScrollTarget(focusSection);
        const [fullProduct, savedTi] = await Promise.all([
            fetchProductById(product.id),
            fetchSavedTherapeuticIndex(product.id),
        ]);
        const productToEdit = fullProduct || product;
        const localProduct = doctorProducts.find((p) => p.id === product.id) || kits.find((p) => p.id === product.id);
        const merged = { ...(localProduct || {}), ...productToEdit };
        const determinedType = productToEdit.type || product.type || localProduct?.type || 'doctor';

        setCurrentProduct({ 
            ...merged, 
            type: determinedType,
            therapeutic_index: savedTi ? cleanTherapeuticIndex(savedTi) : null 
        });
        const detailsArray = Array.isArray(merged.details) ? merged.details : [];
        const expandableArray = Array.isArray(merged.expandable) ? merged.expandable : [];

        const findContent = (title) => {
            const item = detailsArray.find(d => d.title?.toLowerCase() === title.toLowerCase());
            return item ? (Array.isArray(item.content) ? item.content.join(', ') : item.content) : '';
        };

        setFormData({
            ...merged,
            type: determinedType,
            carouselImages: Array.isArray(merged.carouselImages) ? merged.carouselImages : [],
            details: detailsArray,
            expandable: expandableArray,
            price: merged.price || '',
            priceAmount: (() => {
                const p = String(merged.price || '');
                // Match the first standalone number (the price)
                const m = p.match(/Rs\.?\s*(\d+)/i) || p.match(/(\d+)/);
                return m ? m[1] : '';
            })(),
            priceQty: (() => {
                const p = String(merged.price || '');
                // Match 'for X caplets/tablets/gm'
                const m = p.match(/for\s+(\d+)/i);
                return m ? m[1] : '';
            })(),
            subtitle: findContent('Subtitle'),
            included: findContent('Included') || findContent('Includes'),
            highlights: findContent('Highlights'),
            therapeutic_index: savedTi || getDefaultTherapeuticIndex(merged.id) || emptyTherapeuticIndex()
        });
        setShowModal(true);
    };

    const handleCreate = () => {
        setCurrentProduct(null);
        setFormData({
            id: '',
            title: '',
            image: '',
            carouselImages: [],
            category: '',
            type: activeTab,
            description: '',
            benefits: '',
            dosage: '',
            price: '',
            priceAmount: '',
            priceQty: '',
            weight: '',
            details: [],
            expandable: [],
            stock: 100,
            subtitle: '',
            included: '',
            highlights: '',
            therapeutic_index: emptyTherapeuticIndex()
        });
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this product?')) return;

        try {
            const { error } = await supabase
                .from('products')
                .delete()
                .eq('id', id);

            if (error) throw error;

            invalidateCache('products:');
            refresh();
            loadTiStats();
        } catch (error) {
            console.error('Error deleting product:', error);
            alert('Error deleting product: ' + error.message);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.image) {
            alert('Please upload a product image.');
            return;
        }
        try {
            let finalDetails = [];

            if (formData.type === 'kit') {
                let existingDetails = Array.isArray(formData.details) ? [...formData.details] : [];
                const updateSection = (title, content, isArray = false) => {
                    if (!content) return;
                    const dbContent = isArray ? content.split(',').map(s => s.trim()).filter(Boolean) : content;
                    const idx = existingDetails.findIndex(d => d.title?.toLowerCase() === title.toLowerCase());
                    if (idx > -1) existingDetails[idx].content = dbContent;
                    else existingDetails.push({ title, content: dbContent });
                };
                if (formData.subtitle) updateSection('Subtitle', formData.subtitle);
                if (formData.included) updateSection('Includes', formData.included, true);
                if (formData.highlights) updateSection('Highlights', formData.highlights);
                finalDetails = existingDetails;
            } else {
                finalDetails = Array.isArray(formData.details) ? formData.details : [];
            }

            const productData = sanitizeForDb({
                id: formData.id,
                title: formData.title,
                image: formData.image,
                carouselImages: Array.isArray(formData.carouselImages) ? formData.carouselImages : [],
                category: formData.category,
                type: formData.type,
                description: formData.description,
                benefits: formData.benefits,
                dosage: formData.dosage,
                price: (() => {
                    const amt = formData.priceAmount;
                    const qty = formData.priceQty;
                    if (amt && qty) return `MRP: Rs ${amt} for ${qty} caplets`;
                    if (amt) return `MRP: Rs ${amt}`;
                    return formData.price || '';
                })(),
                weight: formData.weight,
                stock: formData.stock,
                details: finalDetails,
                ...(formData.type === 'doctor' && { expandable: Array.isArray(formData.expandable) ? formData.expandable : [] }),
                ...(formData.type === 'doctor' && { therapeutic_index: cleanTherapeuticIndex(formData.therapeutic_index) })
            }, PRODUCT_SCHEMA);
            if (!currentProduct && !productData.therapeutic_index) delete productData.therapeutic_index;

            const newType = productData.type || 'doctor';
            const previousType = currentProduct?.type || activeTab;
            const typeChanged = previousType !== newType;

            if (currentProduct) {
                // Update - only send changed fields
                const changed = getChangedFields(currentProduct, productData, ['id']);
                if (Object.keys(changed).length === 0) {
                    setShowModal(false);
                    return;
                }
                const { error } = await supabase
                    .from('products')
                    .update(changed)
                    .eq('id', currentProduct.id)
                    .select(LIST_COLUMNS)
                    .single();
                if (error) throw error;
                if (currentProduct?.image && productData.image && currentProduct.image !== productData.image) {
                    deleteFromStorageByUrl(currentProduct.image).catch(() => {});
                }
            } else {
                // Create
                if (!productData.id) {
                    productData.id = productData.title.toLowerCase().replace(/\s+/g, '-');
                }
                const { data: created, error } = await supabase
                    .from('products')
                    .insert([productData])
                    .select(LIST_COLUMNS)
                    .single();
                if (error) throw error;
            }

            // Invalidate all app & admin caches
            invalidateCache();
            if (typeof window !== 'undefined') {
                try {
                    for (let i = window.localStorage.length - 1; i >= 0; i--) {
                        const k = window.localStorage.key(i);
                        if (k && (k.startsWith('eucrasia_cache_') || k.startsWith('admin_products_page_'))) {
                            window.localStorage.removeItem(k);
                        }
                    }
                } catch {}
            }

            if (typeChanged) {
                // Switch immediately to the new tab so the user sees the moved product
                setActiveTab(newType);
                setFilterCategory('All');
                setPage(1);
            } else {
                refresh();
            }

            loadTiStats();
            setNotice({
                tone: 'success',
                text: typeChanged
                    ? `"${productData.title}" saved and moved to ${newType === 'kit' ? 'Combo packs' : 'D2D products'}.`
                    : `"${productData.title}" saved.`
            });
            setShowModal(false);
        } catch (error) {
            console.error('Error saving product:', error);
            if (error.message?.includes('therapeutic_index')) {
                alert('Therapeutic Index column is missing in the database. Run src/supabase_migrations/products_therapeutic_index.sql in the Supabase SQL Editor, then save again.');
                return;
            }
            alert('Error saving product. Check console. ' + error.message);
        }
    };

    const seedData = async () => {
        if (!window.confirm('This will import/reset all products. D2D products and Combo packs will be upserted from data files. Continue?')) return;

        try {
            const tiMap = await fetchExistingTiMap();
            // Remove all existing D2D (doctor) products before seeding
            const { error: deleteError } = await supabase
                .from('products')
                .delete()
                .eq('type', 'doctor');

            if (deleteError) throw deleteError;

            const doctorPayload = doctorProducts.map(p => ({
                ...p,
                type: 'doctor',
                details: p.details || [],
                expandable: p.expandable || [],
                therapeutic_index: tiMap.get(p.id) || cleanTherapeuticIndex(getDefaultTherapeuticIndex(p.id))
            }));
            if (doctorPayload.length > 0) {
                const { error: doctorError } = await supabase.from('products').insert(doctorPayload);
                if (doctorError) throw doctorError;
            }
        } catch (err) {
            console.error('Error resetting D2D products:', err);
            alert('Error resetting D2D products: ' + err.message);
            return;
        }

        const allProducts = [
            ...doctorProducts.map(p => ({ ...p, type: 'doctor', details: p.details || [], expandable: p.expandable || [], weight: p.weight || 0 })),
            ...kits.map(k => ({
                id: k.id,
                title: k.title,
                image: k.image,
                category: k.category,
                type: 'kit', // Explicitly set type to kit
                description: k.description,
                benefits: k.benefits,
                dosage: '',
                price: k.price,
                details: [
                    ...(k.details || []),
                    { title: 'Subtitle', content: k.subtitle },
                    { title: 'Includes', content: k.includes }
                ],
                stock: 50,
                weight: k.weight || 0
            }))
        ];

        // Upsert kits (D2D already inserted above)
        const { error } = await supabase.from('products').upsert(allProducts, { onConflict: 'id' });

        if (error) {
            console.error('Error seeding data:', error);
            alert('Error importing data: ' + error.message);
        } else {
            alert('Data imported successfully!');
            invalidateCache('products:');
            refresh();
            loadTiStats();
        }
    };

    const resetD2DOnly = async () => {
        if (!window.confirm('Reset D2D products (no duplicates)? All existing doctor products will be replaced.')) return;
        try {
            const tiMap = await fetchExistingTiMap();
            const { error: deleteError } = await supabase.from('products').delete().eq('type', 'doctor');
            if (deleteError) throw deleteError;
            const doctorPayload = doctorProducts.map(p => ({
                ...p,
                type: 'doctor',
                details: p.details || [],
                expandable: p.expandable || [],
                therapeutic_index: tiMap.get(p.id) || cleanTherapeuticIndex(getDefaultTherapeuticIndex(p.id))
            }));
            if (doctorPayload.length > 0) {
                const { error: insertError } = await supabase.from('products').insert(doctorPayload);
                if (insertError) throw insertError;
            }
            alert('D2D reset complete.');
            invalidateCache('products:');
            refresh();
            loadTiStats();
        } catch (err) {
            console.error('Error resetting D2D:', err);
            alert('Error: ' + err.message);
        }
    };

    const checkUnusedImages = async () => {
        setCleanupLoading(true);
        try {
            // 1. Get all DB image URLs from products table
            const { data: dbProducts, error: dbError } = await supabase
                .from('products')
                .select('image');

            if (dbError) throw dbError;

            // Extract filenames from DB URLs
            const usedImageNames = new Set(
                dbProducts
                    .map(p => p.image)
                    .filter(Boolean)
                    .map(url => {
                        try {
                            // Extract filename from URL (assumes standard Supabase storage URL structure)
                            return decodeURIComponent(url.split('/').pop());
                        } catch (e) {
                            return null;
                        }
                    })
                    .filter(Boolean)
            );

            // 2. Also include blog images to avoid deleting shared bucket files
            const { data: dbBlogs, error: blogError } = await supabase
                .from('blogs')
                .select('image');

            if (!blogError && dbBlogs) {
                dbBlogs.forEach((b) => {
                    if (!b.image) return;
                    try {
                        const name = decodeURIComponent(b.image.split('/').pop());
                        if (name) usedImageNames.add(name);
                    } catch (e) { }
                });
            }

            // 3. Get all files from 'product-images' bucket
            // Note: split into chunks if > 1000 files, implemented simple list for now
            const { data: storageFiles, error: storageError } = await supabase.storage
                .from('product-images')
                .list('', { limit: 1000, offset: 0 });

            if (storageError) throw storageError;

            // 3. Filter files that are NOT in the used set
            // Also exclude .emptyFolderPlaceholder if exists, or folders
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
        if (!window.confirm(`Are you sure you want to permanently delete ${unusedFiles.length} images? This cannot be undone.`)) return;

        setCleanupLoading(true);
        try {
            const filesToDelete = unusedFiles.map(f => f.name);

            // Delete from storage
            const { data, error } = await supabase.storage
                .from('product-images')
                .remove(filesToDelete);

            if (error) throw error;

            alert(`Successfully deleted ${filesToDelete.length} unused images.`);
            setShowCleanupModal(false);
            setUnusedFiles([]);

        } catch (error) {
            console.error('Error deleting files:', error);
            alert('Error deleting files: ' + error.message);
        } finally {
            setCleanupLoading(false);
        }
    };

     useEffect(() => {
        const savedPage = Number(localStorage.getItem(`admin_products_page_${activeTab}`)) || 1;
        setPage(savedPage);
    }, [activeTab, setPage]);

    // ... (rest of code)

    const tabProducts = products.filter(p => (p.type || 'doctor') === activeTab);
    const uniqueCategories = ['All', ...new Set(tabProducts.map(p => p.category).filter(Boolean))];

    const finalDisplayedProducts = filterCategory === 'All'
        ? tabProducts
        : tabProducts.filter(p => p.category === filterCategory);

    return (
        <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
            {notice && (
                <div
                    role="status"
                    className={`fixed right-6 top-20 z-[80] flex max-w-sm items-start gap-3 rounded-xl border px-4 py-3 text-sm shadow-lg ${
                        notice.tone === 'error' ? 'border-red-200 bg-red-50 text-red-800' : 'border-emerald-200 bg-white text-emerald-900'
                    }`}
                >
                    <span className={`mt-1 h-2 w-2 flex-none rounded-full ${notice.tone === 'error' ? 'bg-red-500' : 'bg-emerald-500'}`} />
                    <span className="flex-1">{notice.text}</span>
                    <button onClick={() => setNotice(null)} className="text-slate-400 hover:text-slate-600" aria-label="Dismiss">&times;</button>
                </div>
            )}

            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">Catalogue</p>
                    <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">Product Management</h1>
                    <p className="mt-1 text-sm text-slate-500">Manage D2D products, combo packs and their Therapeutic Index pages.</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    <button
                        onClick={() => runTiSync()}
                        disabled={tiSyncing}
                        className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-60"
                        title="Save the original Therapeutic Index content to products that have none. Existing content is never overwritten."
                    >
                        <svg className={`h-4 w-4 ${tiSyncing ? 'animate-spin' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-3-6.7L21 8" /><path d="M21 3v5h-5" /></svg>
                        {tiSyncing ? 'Syncing…' : 'Sync Therapeutic Index'}
                    </button>
                    <div className="relative" ref={menuRef}>
                        <button
                            onClick={() => setMenuOpen((v) => !v)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
                            aria-haspopup="menu"
                            aria-expanded={menuOpen}
                        >
                            More actions
                            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 9l6 6 6-6" /></svg>
                        </button>
                        {menuOpen && (
                            <div role="menu" className="absolute right-0 z-30 mt-2 w-72 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-xl">
                                {[
                                    { label: 'Sync all products', hint: 'Re-import D2D products and combo packs from data files', onClick: seedData },
                                    { label: 'Reset D2D only', hint: 'Replace D2D products with the default list', onClick: resetD2DOnly },
                                    { label: cleanupLoading ? 'Scanning storage…' : 'Clean up storage', hint: 'Find images not used by any product', onClick: checkUnusedImages, danger: true },
                                ].map((item) => (
                                    <button
                                        key={item.hint}
                                        role="menuitem"
                                        onClick={() => { setMenuOpen(false); item.onClick(); }}
                                        className="block w-full px-4 py-2.5 text-left hover:bg-slate-50"
                                    >
                                        <span className={`block text-sm font-medium ${item.danger ? 'text-red-600' : 'text-slate-800'}`}>{item.label}</span>
                                        <span className="block text-xs text-slate-500">{item.hint}</span>
                                    </button>
                                ))}
                                <p className="border-t border-slate-100 px-4 py-2 text-[11px] text-slate-400">Therapeutic Index content is kept when products are re-imported.</p>
                            </div>
                        )}
                    </div>
                    <button
                        onClick={handleCreate}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#1a3a2e] px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-[#244d3d]"
                    >
                        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
                        Add product
                    </button>
                </div>
            </div>

            <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
                {[
                    { label: 'D2D products', value: tiStats?.doctor, tone: 'text-slate-900' },
                    { label: 'Combo packs', value: tiStats?.kit, tone: 'text-slate-900' },
                    { label: 'Therapeutic Index complete', value: tiStats?.complete, tone: 'text-emerald-700' },
                    { label: 'Needs attention', value: tiStats ? tiStats.partial + tiStats.none : undefined, tone: 'text-amber-700', hint: 'Missing sections or no content' },
                ].map((s) => (
                    <div key={s.label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm" title={s.hint}>
                        <p className="text-xs font-medium text-slate-500">{s.label}</p>
                        <p className={`mt-1 text-2xl font-bold tabular-nums ${s.tone}`}>{s.value ?? '–'}</p>
                    </div>
                ))}
            </div>

            <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <nav className="inline-flex w-fit rounded-xl bg-slate-100 p-1" aria-label="Product type">
                    {[
                        { id: 'doctor', label: 'D2D Products' },
                        { id: 'kit', label: 'Combo packs' },
                    ].map((t) => (
                        <button
                            key={t.id}
                            onClick={() => {
                                if (t.id === activeTab) return;
                                setPage(Number(localStorage.getItem(`admin_products_page_${t.id}`)) || 1);
                                setFilterCategory('All');
                                setActiveTab(t.id);
                            }}
                            className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                                activeTab === t.id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                            }`}
                        >
                            {t.label}
                        </button>
                    ))}
                </nav>
                <div className="flex gap-2 overflow-x-auto pb-1 hide-scrollbar">
                    {uniqueCategories.map(cat => (
                        <button
                            key={cat}
                            onClick={() => setFilterCategory(cat)}
                            className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${filterCategory === cat
                                ? 'bg-[#1a3a2e] text-white'
                                : 'bg-white text-slate-600 ring-1 ring-inset ring-slate-200 hover:bg-slate-50'
                                }`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>
            </div>

            {fetchError ? (
                <div className="p-12 text-center bg-red-50 rounded-xl border border-red-100">
                    <div className="text-red-900 font-semibold mb-2">Failed to load products</div>
                    <p className="text-red-600/80 text-sm mb-6">{fetchError.message || 'Check your internet connection or Supabase configuration.'}</p>
                    <button 
                        onClick={() => (page > 1 ? setPage(1) : refresh())}
                        className="px-6 py-2 bg-red-600 text-white rounded-full text-sm font-medium hover:bg-red-700 transition-colors"
                    >
                        Retry Connection
                    </button>
                </div>
            ) : loading ? (
                <div className="flex justify-center p-12">
                   <div className="w-8 h-8 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin" />
                </div>
            ) : (
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="hidden grid-cols-[1fr_180px_auto] gap-4 border-b border-slate-200 bg-slate-50 px-5 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 md:grid">
                        <span>Product</span>
                        <span>Price</span>
                        <span className="text-right">Actions</span>
                    </div>
                    <ul className="divide-y divide-slate-100">
                        {finalDisplayedProducts.map((product) => {
                            const isDoctor = (product.type || 'doctor') === 'doctor';
                            const pagePath = `${isDoctor ? '/doctors' : '/product'}/${product.id}`;
                            return (
                                <li key={product.id} className="grid gap-4 px-5 py-4 transition-colors hover:bg-slate-50/70 md:grid-cols-[1fr_180px_auto] md:items-center">
                                    <div className="flex min-w-0 items-center gap-4">
                                        <div className="h-16 w-16 flex-none overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                                            <img
                                                className="h-full w-full object-cover"
                                                src={getOptimizedImageUrl(product.image, "thumbnail")}
                                                alt={`${product.title} - Product thumbnail`}
                                                loading="lazy"
                                                decoding="async"
                                            />
                                        </div>
                                        <div className="min-w-0">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <p className="truncate text-base font-semibold text-slate-900">{product.title}</p>
                                                <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide text-slate-600">
                                                    {product.category}
                                                </span>
                                            </div>
                                            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
                                                {isDoctor ? (
                                                    <span className="inline-flex items-center gap-1.5 font-medium text-slate-500">
                                                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                                        Listed on D2D page
                                                    </span>
                                                ) : (product.stock ?? 0) === 0 ? (
                                                    <span className="font-medium text-red-600">Out of stock</span>
                                                ) : (
                                                    <span className="text-slate-500">Stock: {product.stock} units</span>
                                                )}
                                                {((product.type || activeTab) === 'doctor') && (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleEdit(product, 'pm-ti')}
                                                        className="rounded-full transition hover:opacity-80"
                                                        title="Edit Therapeutic Index (D2D only)"
                                                    >
                                                        <TiStatusBadge ti={product.therapeutic_index} />
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="text-sm font-medium text-slate-800">{displayPrice(product.price)}</div>
                                    <div className="flex items-center gap-2 md:justify-end">
                                        <a
                                            href={pagePath}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-white hover:text-slate-800"
                                            title="View product page"
                                        >
                                            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
                                        </a>
                                        <button
                                            onClick={() => handleEdit(product)}
                                            className="rounded-lg bg-[#1a3a2e] px-4 py-2 text-sm font-semibold text-white hover:bg-[#244d3d]"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            onClick={() => handleDelete(product.id)}
                                            className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50"
                                            title="Delete product"
                                        >
                                            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" /></svg>
                                        </button>
                                    </div>
                                </li>
                            );
                        })}
                        {finalDisplayedProducts.length === 0 && (
                            <li className="p-10 text-center text-sm text-slate-500">No products found.</li>
                        )}
                    </ul>
                    {totalPages > 1 && (
                        <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3">
                            <span className="text-sm text-slate-500">Page {page} of {totalPages} · {totalCount} total</span>
                            <div className="flex gap-2">
                                <button type="button" onClick={prevPage} disabled={page <= 1} className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm hover:bg-slate-50 disabled:opacity-50">Previous</button>
                                <button type="button" onClick={nextPage} disabled={page >= totalPages} className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm hover:bg-slate-50 disabled:opacity-50">Next</button>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-6xl max-h-[92vh] flex flex-col overflow-hidden">

                        {/* Header */}
                        <div className="flex-none border-b border-slate-200 bg-white">
                            <div className="flex items-center justify-between gap-4 px-6 py-4">
                                <div className="flex min-w-0 items-center gap-3">
                                    <div className="h-11 w-11 flex-none overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                                        {formData.image && <img src={formData.image} alt="" className="h-full w-full object-cover" />}
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
                                            {currentProduct ? 'Edit product' : 'New product'} · {formData.type === 'kit' ? 'Combo pack' : 'D2D product'}
                                        </p>
                                        <h2 className="truncate text-lg font-bold text-slate-900">{formData.title || 'Untitled product'}</h2>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setShowModal(false)}
                                    className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
                                    aria-label="Close"
                                >
                                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>
                            <nav className="flex gap-1 overflow-x-auto px-6 pb-3 hide-scrollbar" aria-label="Form sections">
                                {FORM_SECTIONS.map((s) => (
                                    <button
                                        key={s.id}
                                        type="button"
                                        onClick={() => document.getElementById(s.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                                        className="whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold text-slate-600 ring-1 ring-inset ring-slate-200 hover:bg-slate-50 hover:text-slate-900"
                                    >
                                        {s.label}
                                    </button>
                                ))}
                            </nav>
                        </div>

                        {/* Scrollable Body */}
                        <div className="flex-1 overflow-y-auto bg-slate-50 p-6">
                            <form id="product-form" onSubmit={handleSubmit} className="space-y-5">
                                <FormSection id="pm-basics" title="Basic information" description="Fields marked * are required.">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                                        <select
                                            name="type"
                                            value={formData.type}
                                            onChange={handleInputChange}
                                            className="block w-full border-gray-300 rounded-lg shadow-sm focus:ring-amber-500 focus:border-amber-500 sm:text-sm p-2.5 border"
                                        >
                                            <option value="doctor">Doctor Product</option>
                                            <option value="kit">Combo pack</option>
                                        </select>
                                    </div>
                                    {!currentProduct && (
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">ID (auto-generated)</label>
                                            <input
                                                name="id"
                                                value={formData.id}
                                                onChange={handleInputChange}
                                                className="block w-full border-gray-300 rounded-lg shadow-sm focus:ring-amber-500 focus:border-amber-500 sm:text-sm p-2.5 border"
                                                placeholder="Leave blank to auto-generate"
                                            />
                                        </div>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Title<RequiredMark /></label>
                                    <input
                                        required
                                        name="title"
                                        value={formData.title}
                                        onChange={handleInputChange}
                                        className="block w-full border-gray-300 rounded-lg shadow-sm focus:ring-amber-500 focus:border-amber-500 sm:text-sm p-2.5 border"
                                    />
                                </div>
                                </FormSection>

                                <FormSection id="pm-media" title="Media" description="Main product image and up to 3 carousel images.">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Product Image<RequiredMark /></label>
                                    <div className="flex items-center gap-4 p-4 border-2 border-dashed border-gray-300 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors">
                                        {formData.image ? (
                                            <img
                                                src={formData.image}
                                                alt="Preview"
                                                className="h-16 w-16 object-cover rounded-md border border-gray-200"
                                                loading="lazy"
                                                decoding="async"
                                            />
                                        ) : (
                                            <div className="h-16 w-16 bg-gray-200 rounded-md flex items-center justify-center text-gray-400">
                                                <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                </svg>
                                            </div>
                                        )}
                                        <div className="flex-1">
                                            <label className="cursor-pointer">
                                                <span className="bg-amber-100 text-amber-800 text-sm font-semibold px-4 py-2 rounded-full hover:bg-amber-200 transition-colors inline-block">
                                                    {uploading ? 'Processing...' : 'Choose File'}
                                                </span>
                                                <input
                                                    type="file"
                                                    accept="image/*"
                                                    onChange={handleImageUpload}
                                                    disabled={uploading}
                                                    className="hidden"
                                                />
                                            </label>
                                            <p className="text-xs text-gray-500 mt-2">
                                                {formData.image ? 'Click to change' : 'Upload a product image'}
                                            </p>
                                        </div>
                                    </div>
                                    <input type="hidden" name="image" value={formData.image} />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Carousel Images (Max 3, auto compressed &lt; 50KB)</label>
                                    <div className="grid grid-cols-3 gap-4">
                                        {[0, 1, 2].map((index) => {
                                            const imgUrl = (formData.carouselImages || [])[index];
                                            return (
                                                <div key={index} className="relative flex flex-col items-center justify-center p-3 border-2 border-dashed border-gray-300 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors">
                                                    {imgUrl ? (
                                                        <>
                                                            <img
                                                                src={imgUrl}
                                                                alt={`Carousel ${index + 1}`}
                                                                className="h-24 w-full object-cover rounded-md border border-gray-200"
                                                                loading="lazy"
                                                            />
                                                            <button
                                                                type="button"
                                                                onClick={() => removeCarouselImage(index)}
                                                                className="absolute top-1 right-1 bg-red-600 text-white p-1 rounded-full hover:bg-red-700 shadow-sm"
                                                                title="Remove Image"
                                                            >
                                                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                                                            </button>
                                                        </>
                                                    ) : (
                                                        <div className="flex flex-col items-center">
                                                            <svg className="h-8 w-8 text-gray-400 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                                                            </svg>
                                                            <label className="cursor-pointer">
                                                                <span className="text-xs text-amber-600 font-medium hover:text-amber-700">Add Image</span>
                                                                <input
                                                                    type="file"
                                                                    accept="image/*"
                                                                    onChange={(e) => handleCarouselImageUpload(e, index)}
                                                                    disabled={uploading}
                                                                    className="hidden"
                                                                />
                                                            </label>
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                                </FormSection>

                                <FormSection id="pm-pricing" title="Category & pricing">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Category<RequiredMark /></label>
                                        <input
                                            required
                                            name="category"
                                            list="category-options"
                                            value={formData.category}
                                            onChange={handleInputChange}
                                            className="block w-full border-gray-300 rounded-lg shadow-sm focus:ring-amber-500 focus:border-amber-500 sm:text-sm p-2.5 border"
                                            placeholder="Select or type..."
                                        />
                                        <datalist id="category-options">
                                            {formData.type === 'doctor' ? (
                                                <>
                                                    <option value="Bone & Joint" />
                                                    <option value="Stress & Anxiety" />
                                                    <option value="Reproductive" />
                                                    <option value="Diabetes" />
                                                    <option value="Herbal Antibiotic" />
                                                    <option value="Gastro" />
                                                    <option value="Liver" />
                                                    <option value="Hemorrhoids" />
                                                    <option value="Vascular" />
                                                </>
                                            ) : (
                                                <>
                                                    <option value="Stress & Anxiety" />
                                                    <option value="Circulation" />
                                                    <option value="Wellness" />
                                                    <option value="Bone & Joint" />
                                                    <option value="Skin Care" />
                                                    <option value="Immunity" />
                                                </>
                                            )}
                                        </datalist>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Price (₹)<RequiredMark /></label>
                                        <input 
                                            required
                                            type="number"
                                            min="0"
                                            name="priceAmount" 
                                            value={formData.priceAmount} 
                                            onChange={handleInputChange} 
                                            placeholder="e.g. 1440" 
                                            className="block w-full border-gray-300 rounded-lg shadow-sm focus:ring-amber-500 focus:border-amber-500 sm:text-sm p-2.5 border" 
                                        />
                                        {formData.priceAmount && formData.priceQty && (
                                            <p className="mt-1 text-xs text-gray-400">Saves as: MRP: Rs {formData.priceAmount} for {formData.priceQty} caplets</p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Quantity (caplets){formData.type === 'doctor' && <RequiredMark />}</label>
                                        <input 
                                            required={formData.type === 'doctor'}
                                            type="number"
                                            min="1"
                                            name="priceQty" 
                                            value={formData.priceQty} 
                                            onChange={handleInputChange} 
                                            placeholder="e.g. 120" 
                                            className="block w-full border-gray-300 rounded-lg shadow-sm focus:ring-amber-500 focus:border-amber-500 sm:text-sm p-2.5 border" 
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Weight (kg)</label>
                                        <input type="number" step="0.01" min="0" name="weight" value={formData.weight || ''} onChange={handleInputChange} className="block w-full border-gray-300 rounded-lg shadow-sm focus:ring-amber-500 focus:border-amber-500 sm:text-sm p-2.5 border" placeholder="e.g. 0.5" />
                                    </div>
                                    {formData.type === 'kit' && (
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Stock<RequiredMark /></label>
                                            <input required type="number" min="0" name="stock" value={formData.stock ?? ''} onChange={handleInputChange} className="block w-full border-gray-300 rounded-lg shadow-sm focus:ring-amber-500 focus:border-amber-500 sm:text-sm p-2.5 border" />
                                        </div>
                                    )}
                                </div>
                                </FormSection>

                                <FormSection id="pm-content" title="Product page content" description="Text shown on the product detail page.">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                                    <textarea name="description" value={formData.description} onChange={handleInputChange} className="block w-full border-gray-300 rounded-lg shadow-sm focus:ring-amber-500 focus:border-amber-500 sm:text-sm p-2.5 border" rows="3" />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Subheading / Subtitle</label>
                                    <input
                                        name="subtitle"
                                        value={formData.subtitle || ''}
                                        onChange={(e) => setFormData(prev => ({ ...prev, subtitle: e.target.value }))}
                                        className="block w-full border-gray-300 rounded-lg shadow-sm focus:ring-amber-500 focus:border-amber-500 sm:text-sm p-2.5 border"
                                        placeholder="e.g. Caplets & Gel"
                                    />
                                </div>

                                {formData.type === 'doctor' && (
                                    <>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Benefits</label>
                                            <input name="benefits" value={formData.benefits} onChange={handleInputChange} className="block w-full border-gray-300 rounded-lg shadow-sm focus:ring-amber-500 focus:border-amber-500 sm:text-sm p-2.5 border" />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Dosage</label>
                                            <input name="dosage" value={formData.dosage} onChange={handleInputChange} className="block w-full border-gray-300 rounded-lg shadow-sm focus:ring-amber-500 focus:border-amber-500 sm:text-sm p-2.5 border" />
                                        </div>

                                        <div className="border-t border-gray-200 pt-6">
                                            <label className="block text-sm font-medium text-gray-700 mb-2">Details (Indications, Packing, etc.)</label>
                                            <p className="text-xs text-gray-500 mb-3">Each section appears in the product detail page. For list items (e.g. Indications), enter one per line.</p>
                                            {(formData.details || []).map((d, i) => (
                                                <div key={i} className="mb-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                                                    <div className="flex justify-between items-center mb-2">
                                                        <input
                                                            value={d.title || ''}
                                                            onChange={(e) => updateDetails(i, 'title', e.target.value)}
                                                            placeholder="Section title (e.g. Indications, Packing)"
                                                            className="flex-1 mr-2 border-gray-300 rounded-lg shadow-sm focus:ring-amber-500 focus:border-amber-500 sm:text-sm p-2 border"
                                                        />
                                                        <button type="button" onClick={() => removeDetail(i)} className="text-red-600 hover:text-red-800 text-sm font-medium">Remove</button>
                                                    </div>
                                                    <textarea
                                                        value={Array.isArray(d.content) ? d.content.join('\n') : (d.content || '')}
                                                        onChange={(e) => {
                                                            const v = e.target.value;
                                                            const parts = v.split('\n').map(s => s.trim()).filter(Boolean);
                                                            updateDetails(i, 'content', parts.length > 1 ? parts : (parts[0] || v));
                                                        }}
                                                        placeholder="Content (one per line for lists)"
                                                        rows={3}
                                                        className="block w-full border-gray-300 rounded-lg shadow-sm focus:ring-amber-500 focus:border-amber-500 sm:text-sm p-2 border"
                                                    />
                                                </div>
                                            ))}
                                            <button type="button" onClick={addDetail} className="text-amber-600 hover:text-amber-800 text-sm font-medium">+ Add detail section</button>
                                        </div>

                                        <div className="border-t border-gray-200 pt-6">
                                            <label className="block text-sm font-medium text-gray-700 mb-2">Expandable sections (Learn more)</label>
                                            <p className="text-xs text-gray-500 mb-3">Read more / Show less sections. Summary shows by default; content expands on click.</p>
                                            {(formData.expandable || []).map((ex, i) => (
                                                <div key={i} className="mb-4 p-4 bg-amber-50/50 rounded-lg border border-amber-100">
                                                    <div className="flex justify-between items-center mb-2">
                                                        <input
                                                            value={ex.title || ''}
                                                            onChange={(e) => updateExpandable(i, 'title', e.target.value)}
                                                            placeholder="Section title"
                                                            className="flex-1 mr-2 border-gray-300 rounded-lg shadow-sm focus:ring-amber-500 focus:border-amber-500 sm:text-sm p-2 border"
                                                        />
                                                        <button type="button" onClick={() => removeExpandable(i)} className="text-red-600 hover:text-red-800 text-sm font-medium">Remove</button>
                                                    </div>
                                                    <input
                                                        value={ex.summary || ''}
                                                        onChange={(e) => updateExpandable(i, 'summary', e.target.value)}
                                                        placeholder="Summary (shown by default)"
                                                        className="block w-full mb-2 border-gray-300 rounded-lg shadow-sm focus:ring-amber-500 focus:border-amber-500 sm:text-sm p-2 border"
                                                    />
                                                    <textarea
                                                        value={ex.content || ''}
                                                        onChange={(e) => updateExpandable(i, 'content', e.target.value)}
                                                        placeholder="Full content (expands on Read more)"
                                                        rows={4}
                                                        className="block w-full border-gray-300 rounded-lg shadow-sm focus:ring-amber-500 focus:border-amber-500 sm:text-sm p-2 border"
                                                    />
                                                </div>
                                            ))}
                                            <button type="button" onClick={addExpandable} className="text-amber-600 hover:text-amber-800 text-sm font-medium">+ Add expandable section</button>
                                        </div>
                                    </>
                                )}

                                {formData.type === 'kit' && (
                                    <>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Benefits (Comma separated)</label>
                                            <input name="benefits" value={formData.benefits} onChange={handleInputChange} className="block w-full border-gray-300 rounded-lg shadow-sm focus:ring-amber-500 focus:border-amber-500 sm:text-sm p-2.5 border" />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Included Items (Comma separated)</label>
                                            <textarea
                                                name="included"
                                                value={formData.included || ''}
                                                onChange={(e) => setFormData(prev => ({ ...prev, included: e.target.value }))}
                                                className="block w-full border-gray-300 rounded-lg shadow-sm focus:ring-amber-500 focus:border-amber-500 sm:text-sm p-2.5 border"
                                                rows="2"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Highlights</label>
                                            <textarea
                                                name="highlights"
                                                value={formData.highlights || ''}
                                                onChange={(e) => setFormData(prev => ({ ...prev, highlights: e.target.value }))}
                                                className="block w-full border-gray-300 rounded-lg shadow-sm focus:ring-amber-500 focus:border-amber-500 sm:text-sm p-2.5 border"
                                                rows="2"
                                                placeholder="Clinician-inspired combo pack..."
                                            />
                                        </div>
                                    </>
                                )}
                                </FormSection>

                                {formData.type === 'doctor' && (
                                    <div id="pm-ti" className="scroll-mt-4">
                                        <div className="mb-2 flex items-center justify-between rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-800">
                                            <span className="font-medium">✨ D2D Exclusive: Content saved here reflects live on the Therapeutic Index page.</span>
                                        </div>
                                        <TherapeuticIndexEditor
                                            value={formData.therapeutic_index}
                                            onChange={(ti) => setFormData(prev => ({ ...prev, therapeutic_index: ti }))}
                                            productId={currentProduct?.id || formData.id}
                                            previewPath={currentProduct?.id
                                                ? `/therapeutic-index?product=${currentProduct.id}`
                                                : `/therapeutic-index`}
                                        />
                                    </div>
                                )}
                            </form>
                        </div>

                        {/* Footer */}
                        <div className="flex-none px-6 py-4 bg-white border-t border-slate-200 flex items-center justify-between gap-3">
                            <p className="hidden text-xs text-slate-500 sm:block">Changes, including the Therapeutic Index, are saved together.</p>
                            <div className="flex gap-3">
                            <button
                                type="button"
                                onClick={() => setShowModal(false)}
                                className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 text-sm font-medium hover:bg-slate-50 transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-200"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                form="product-form"
                                className="px-5 py-2 bg-[#1a3a2e] border border-transparent rounded-lg text-white text-sm font-semibold hover:bg-[#244d3d] shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500"
                            >
                                Save Product
                            </button>
                            </div>
                        </div>

                    </div>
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
                                <p className="text-green-600 font-medium">No unused images found! Your storage is clean.</p>
                            ) : (
                                <>
                                    <p className="mb-4 text-gray-600">
                                        Found <span className="font-bold text-red-600">{unusedFiles.length}</span> images in storage that are not linked to any product in the database.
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
                                    <p className="text-xs text-amber-600 bg-amber-50 p-2 rounded border border-amber-100">
                                        Warning: This will permanently delete these files. Ensure they are not used in other parts of the site (e.g. blog posts) before deleting.
                                    </p>
                                </>
                            )}
                        </div>
                        <div className="p-6 bg-gray-50 border-t border-gray-100 flex justify-end gap-3">
                            <button
                                onClick={() => setShowCleanupModal(false)}
                                className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                            >
                                Close
                            </button>
                            {unusedFiles.length > 0 && (
                                <button
                                    onClick={deleteUnusedImages}
                                    disabled={cleanupLoading}
                                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
                                >
                                    {cleanupLoading ? 'Deleting...' : 'Delete All Unused'}
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProductManagement;
