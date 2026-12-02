import React, { useEffect, useState } from "react";
import { supabase } from "../../supabaseClient";
import { QRCodeCanvas } from "qrcode.react";

const REVIEW_COLUMNS = "id, customer_name, email, product_id, order_id, tablet_names, rating, feedback, approved, created_at";

const ReviewManagement = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);

  const reviewUrl = "https://eucrasia.in/review";

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("reviews")
        .select(REVIEW_COLUMNS)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setReviews(data || []);
    } catch (err) {
      console.error(err);
      setReviews([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const handleApprove = async (id, approved) => {
    setUpdating(id);
    try {
      const { error } = await supabase
        .from("reviews")
        .update({ approved })
        .eq("id", id);

      if (error) throw error;
      setReviews((prev) =>
        prev.map((r) => (r.id === id ? { ...r, approved } : r))
      );
    } catch (err) {
      console.error(err);
      alert("Failed to update: " + err.message);
    } finally {
      setUpdating(null);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this review?")) return;
    setUpdating(id);
    try {
      const { error } = await supabase.from("reviews").delete().eq("id", id);
      if (error) throw error;
      setReviews((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      console.error(err);
      alert("Failed to delete: " + err.message);
    } finally {
      setUpdating(null);
    }
  };

  const copyLink = () => {
    navigator.clipboard.writeText(reviewUrl);
    alert("Link copied to clipboard!");
  };

  const downloadQR = () => {
    const wrapper = document.getElementById("review-qr-wrapper");
    const canvas = wrapper?.querySelector("canvas");
    if (!canvas) return;
    const png = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = png;
    a.download = "eucrasia-review-qr.png";
    a.click();
  };

  const pendingCount = reviews.filter((r) => !r.approved).length;
  const approvedCount = reviews.filter((r) => r.approved).length;

  const handleBulkApprove = async () => {
    const pending = reviews.filter((r) => !r.approved && r.rating != null);
    if (pending.length === 0) {
      alert("No pending reviews to approve.");
      return;
    }
    if (!window.confirm(`Approve ${pending.length} pending review(s)? They will appear on the Reviews page.`)) return;
    setUpdating("bulk");
    try {
      const { error } = await supabase
        .from("reviews")
        .update({ approved: true })
        .in("id", pending.map((r) => r.id));

      if (error) throw error;
      setReviews((prev) =>
        prev.map((r) => (pending.some((p) => p.id === r.id) ? { ...r, approved: true } : r))
      );
      alert(`${pending.length} review(s) approved. They will now show on the Reviews page.`);
    } catch (err) {
      console.error(err);
      alert("Failed to approve: " + err.message);
    } finally {
      setUpdating(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Review Management</h1>
        <p className="mt-1 text-sm text-gray-500">
          Manage customer feedback. Approve reviews to show them as testimonials on the Reviews page.
        </p>
      </div>

      {/* QR Code Section */}
      <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900 mb-2">QR Code for Review Link</h2>
        <p className="text-sm text-gray-600 mb-4">
          Share this QR code with clients. Scanning it will open the review feedback form.
        </p>
        <div className="flex flex-wrap items-center gap-6">
          <div id="review-qr-wrapper" className="bg-white p-4 rounded-lg border border-gray-200 inline-block">
            <QRCodeCanvas value={reviewUrl} size={180} level="M" />
          </div>
          <div className="flex flex-col gap-2">
            <p className="text-sm font-mono text-gray-600 break-all max-w-xs">{reviewUrl}</p>
            <div className="flex gap-2">
              <button
                onClick={copyLink}
                className="px-4 py-2 text-sm font-medium text-emerald-700 bg-emerald-50 rounded-md hover:bg-emerald-100"
              >
                Copy Link
              </button>
              <button
                onClick={downloadQR}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
              >
                Download QR
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Stats + Bulk Approve */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="bg-white rounded-lg shadow p-4 border border-gray-200">
            <p className="text-sm text-gray-500">Total</p>
            <p className="text-2xl font-bold text-gray-900">{reviews.length}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-4 border border-gray-200">
            <p className="text-sm text-gray-500">Approved</p>
            <p className="text-2xl font-bold text-emerald-600">{approvedCount}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-4 border border-gray-200">
            <p className="text-sm text-gray-500">Pending</p>
            <p className="text-2xl font-bold text-amber-600">{pendingCount}</p>
          </div>
        </div>
        {pendingCount > 0 && (
          <button
            onClick={handleBulkApprove}
            disabled={updating === "bulk"}
            className="px-4 py-2 text-sm font-medium text-white bg-emerald-600 rounded-md hover:bg-emerald-700 disabled:opacity-50"
          >
            {updating === "bulk" ? "Approving..." : `Approve all (${pendingCount})`}
          </button>
        )}
      </div>

      {/* Reviews List */}
      <div className="bg-white rounded-lg shadow border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-gray-500">Loading reviews...</div>
        ) : reviews.length === 0 ? (
          <div className="p-12 text-center text-gray-500">No reviews yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rating</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Feedback</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {reviews.map((r) => (
                  <tr key={r.id} className={r.approved ? "bg-white" : "bg-amber-50/30"}>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {new Date(r.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">
                      {r.customer_name || "—"}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {r.tablet_names || "—"}
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex gap-0.5">
                        {Array.from({ length: r.rating || 0 }).map((_, i) => (
                          <span key={i} className="text-amber-500">★</span>
                        ))}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 max-w-xs truncate">
                      {r.feedback || "—"}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                          r.approved ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {r.approved ? "Approved" : "Pending"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {updating === r.id ? (
                        <span className="text-gray-400 text-sm">...</span>
                      ) : (
                        <div className="flex justify-end gap-2">
                          {r.rating != null && (
                            <button
                              onClick={() => handleApprove(r.id, !r.approved)}
                              className={`text-sm font-medium ${
                                r.approved
                                  ? "text-amber-600 hover:text-amber-700"
                                  : "text-emerald-600 hover:text-emerald-700"
                              }`}
                            >
                              {r.approved ? "Unapprove" : "Approve"}
                            </button>
                          )}
                          <button
                            onClick={() => handleDelete(r.id)}
                            className="text-sm font-medium text-red-600 hover:text-red-700"
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReviewManagement;
