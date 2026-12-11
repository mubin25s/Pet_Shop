import React, { useEffect, useState } from 'react';
import axios from 'axios';

const ORDER_STATUSES = ['pending', 'processing', 'shipped', 'delivered'];

const STATUS_BADGE_CLASSES = {
    delivered: 'bg-green-100 text-green-700',
    shipped: 'bg-blue-100 text-blue-700',
    processing: 'bg-purple-100 text-purple-700',
    pending: 'bg-yellow-100 text-yellow-700',
};

const AdminOrderList = () => {
    const [orders, setOrders] = useState([]);
    const [updatingId, setUpdatingId] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const res = await axios.get('http://localhost:5000/api/orders');
                setOrders(res.data);
            } catch (err) { console.error(err); }
        };
        fetchOrders();
    }, []);

    const handleStatusChange = async (orderId, newStatus) => {
        setUpdatingId(orderId);
        setError('');
        try {
            const res = await axios.patch(`http://localhost:5000/api/orders/${orderId}/status`, {
                status: newStatus,
            });
            setOrders(prev => prev.map(order => (order._id === orderId ? res.data : order)));
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || 'Failed to update order status.');
        } finally {
            setUpdatingId(null);
        }
    };

    return (
        <div>
            <h2 className="text-xl font-semibold mb-4">Recent Orders</h2>
            {error && (
                <div className="mb-4 p-3 rounded-lg bg-red-100 text-red-700 text-sm">
                    {error}
                </div>
            )}
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="border-b border-gray-200 dark:border-gray-700">
                            <th className="p-4">Order ID</th>
                            <th className="p-4">User</th>
                            <th className="p-4">Total</th>
                            <th className="p-4">Status</th>
                            <th className="p-4">Date</th>
                            <th className="p-4">Update Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {orders.map(order => (
                            <tr key={order._id} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-slate-800/50">
                                <td className="p-4 text-sm font-mono">{order._id.substring(0, 8)}...</td>
                                <td className="p-4">{order.user?.name || 'Unknown'}</td>
                                <td className="p-4">${order.totalAmount}</td>
                                <td className="p-4">
                                    <span className={`px-2 py-1 rounded-full text-xs ${STATUS_BADGE_CLASSES[order.status] || STATUS_BADGE_CLASSES.pending}`}>
                                        {order.status}
                                    </span>
                                </td>
                                <td className="p-4 text-sm text-gray-500">{new Date(order.createdAt).toLocaleDateString()}</td>
                                <td className="p-4">
                                    <select
                                        aria-label={`Update status for order ${order._id}`}
                                        value={order.status}
                                        disabled={updatingId === order._id}
                                        onChange={(e) => handleStatusChange(order._id, e.target.value)}
                                        className="px-2 py-1 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-slate-800 disabled:opacity-50"
                                    >
                                        {ORDER_STATUSES.map(status => (
                                            <option key={status} value={status}>
                                                {status.charAt(0).toUpperCase() + status.slice(1)}
                                            </option>
                                        ))}
                                    </select>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AdminOrderList;
