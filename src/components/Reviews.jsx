import React, { useState, useEffect } from "react";
import { db } from "../firebase";
import { collection, onSnapshot, doc, updateDoc, deleteDoc } from "firebase/firestore";
import { Check, Trash2, X, Edit, Save } from "lucide-react";

const Reviews = () => {
    const [reviews, setReviews] = useState([]);
    const [editingReview, setEditingReview] = useState(null); // Holds the review being edited

    useEffect(() => {
        const unsub = onSnapshot(collection(db, "reviews"), (snap) => {
            setReviews(snap.docs.map(d => ({ id: d.id, ...d.data() })));
        });
        return () => unsub();
    }, []);

    const updateStatus = async (id, status) => {
        try {
            await updateDoc(doc(db, "reviews", id), { status });
        } catch (error) {
            alert("Error updating status");
        }
    };

    const deleteReview = async (id) => {
        if (window.confirm("Are you sure you want to delete this review?")) {
            await deleteDoc(doc(db, "reviews", id));
        }
    };

    const handleEditSave = async () => {
        try {
            const { id, ...data } = editingReview;
            await updateDoc(doc(db, "reviews", id), data);
            setEditingReview(null);
            alert("Review updated successfully!");
        } catch (error) {
            alert("Error saving review");
        }
    };

    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            <h1 className="text-2xl font-bold mb-6 text-gray-800">Review Management</h1>

            {/* Edit Modal */}
            {editingReview && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white p-6 rounded-2xl shadow-xl w-full max-w-md">
                        <h2 className="text-xl font-bold mb-4">Edit Review</h2>
                        <div className="space-y-4">
                            <div>
                                <label className="text-sm font-semibold text-gray-600">User Name</label>
                                <input 
                                    className="w-full border p-2 rounded-lg mt-1"
                                    value={editingReview.name}
                                    onChange={(e) => setEditingReview({...editingReview, name: e.target.value})}
                                />
                            </div>
                            <div>
                                <label className="text-sm font-semibold text-gray-600">Rating (1-5)</label>
                                <input 
                                    type="number" min="1" max="5"
                                    className="w-full border p-2 rounded-lg mt-1"
                                    value={editingReview.rating}
                                    onChange={(e) => setEditingReview({...editingReview, rating: parseInt(e.target.value)})}
                                />
                            </div>
                            <div>
                                <label className="text-sm font-semibold text-gray-600">Review Text</label>
                                <textarea 
                                    className="w-full border p-2 rounded-lg mt-1 h-32"
                                    value={editingReview.review}
                                    onChange={(e) => setEditingReview({...editingReview, review: e.target.value})}
                                />
                            </div>
                        </div>
                        <div className="flex gap-2 mt-6">
                            <button onClick={() => setEditingReview(null)} className="flex-1 py-2 bg-gray-200 rounded-lg font-bold">Cancel</button>
                            <button onClick={handleEditSave} className="flex-1 py-2 bg-blue-600 text-white rounded-lg font-bold">Save Changes</button>
                        </div>
                    </div>
                </div>
            )}

            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-gray-100 text-gray-600 uppercase text-xs">
                        <tr>
                            <th className="p-4">Product</th>
                            <th className="p-4">User Details</th>
                            <th className="p-4">Review Content</th>
                            <th className="p-4">Status</th>
                            <th className="p-4 text-center">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {reviews.map((r) => (
                            <tr key={r.id} className="hover:bg-gray-50 transition-colors">
                                <td className="p-4 font-semibold text-sm">{r.productTitle}</td>
                                <td className="p-4">
                                    <div className="text-sm font-bold">{r.name}</div>
                                    <div className="text-yellow-500 text-xs">{"★".repeat(r.rating)}</div>
                                    <div className="text-gray-400 text-[10px]">{r.email}</div>
                                </td>
                                <td className="p-4 text-sm text-gray-600 max-w-xs truncate">{r.review}</td>
                                <td className="p-4">
                                    <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${
                                        r.status === 'approved' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
                                    }`}>
                                        {r.status.toUpperCase()}
                                    </span>
                                </td>
                                <td className="p-4">
                                    <div className="flex justify-center gap-2">
                                        {r.status === 'pending' && (
                                            <button 
                                                title="Approve"
                                                onClick={() => updateStatus(r.id, 'approved')} 
                                                className="p-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                                            >
                                                <Check size={16}/>
                                            </button>
                                        )}
                                        <button 
                                            title="Edit Review"
                                            onClick={() => setEditingReview(r)} 
                                            className="p-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                                        >
                                            <Edit size={16}/>
                                        </button>
                                        <button 
                                            title="Delete Review"
                                            onClick={() => deleteReview(r.id)} 
                                            className="p-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                                        >
                                            <Trash2 size={16}/>
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default Reviews;