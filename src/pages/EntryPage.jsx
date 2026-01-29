import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Car, Clock, DollarSign, CheckCircle, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

const CAR_TYPES = ['Small', 'Sedan', 'SUV', 'Luxury'];
const WASH_TYPES = ['Basic', 'Premium', 'Full Service'];

const EntryPage = () => {
    const [formData, setFormData] = useState({
        carType: 'Sedan',
        washType: 'Basic',
        entryTime: new Date().toISOString().slice(0, 16), // Format for datetime-local
    });
    const [priceData, setPriceData] = useState({ price: 0, isPeak: false });
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState(null); // success | error

    const calculatePrice = async () => {
        try {
            const res = await axios.post('/api/pricing/calculate', {
                carType: formData.carType,
                entryTime: formData.entryTime,
            });
            setPriceData(res.data);
        } catch (err) {
            console.error('Error calculating price:', err);
        }
    };

    // Recalculate price when inputs change
    useEffect(() => {
        calculatePrice();
    }, [formData.carType, formData.entryTime]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setStatus(null);

        try {
            await axios.post('/api/entries', {
                ...formData,
                price: priceData.price,
            });
            setStatus('success');
            // Reset form slightly but keep time current
            setFormData(prev => ({ ...prev, entryTime: new Date().toISOString().slice(0, 16) }));
        } catch (err) {
            setStatus('error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
            <div className="bg-white rounded-lg shadow-lg overflow-hidden">
                <div className="bg-blue-600 px-6 py-4">
                    <h2 className="text-xl font-bold text-white flex items-center">
                        <Car className="mr-2" /> New Car Wash Entry
                    </h2>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    {/* Car Type Selection */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Car Type</label>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                            {CAR_TYPES.map((type) => (
                                <button
                                    key={type}
                                    type="button"
                                    onClick={() => setFormData({ ...formData, carType: type })}
                                    className={cn(
                                        "py-2 px-4 rounded-md border text-sm font-medium transition-colors",
                                        formData.carType === type
                                            ? "bg-blue-600 text-white border-blue-600"
                                            : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
                                    )}
                                >
                                    {type}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Wash Type Selection */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Wash Type</label>
                        <select
                            value={formData.washType}
                            onChange={(e) => setFormData({ ...formData, washType: e.target.value })}
                            className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md border"
                        >
                            {WASH_TYPES.map(type => (
                                <option key={type} value={type}>{type}</option>
                            ))}
                        </select>
                    </div>

                    {/* Entry Time */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            <span className="flex items-center"><Clock className="w-4 h-4 mr-1" /> Entry Time</span>
                        </label>
                        <input
                            type="datetime-local"
                            value={formData.entryTime}
                            onChange={(e) => setFormData({ ...formData, entryTime: e.target.value })}
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                        />
                    </div>

                    {/* Price Display */}
                    <div className="bg-gray-50 p-4 rounded-md border border-gray-200">
                        <div className="flex justify-between items-center">
                            <span className="text-gray-500 font-medium">Estimated Price</span>
                            <span className="text-2xl font-bold text-gray-900 flex items-center">
                                <DollarSign className="w-5 h-5 text-gray-400" />
                                {priceData.price}
                            </span>
                        </div>
                        {priceData.isPeak && (
                            <div className="mt-2 text-xs font-semibold text-orange-600 bg-orange-100 px-2 py-1 rounded inline-block">
                                ⚡ Peak Hours Pricing Applied
                            </div>
                        )}
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50"
                    >
                        {loading ? 'Processing...' : 'Confirm Entry'}
                    </button>

                    {/* Status Messages */}
                    {status === 'success' && (
                        <div className="rounded-md bg-green-50 p-4">
                            <div className="flex">
                                <div className="flex-shrink-0">
                                    <CheckCircle className="h-5 w-5 text-green-400" aria-hidden="true" />
                                </div>
                                <div className="ml-3">
                                    <p className="text-sm font-medium text-green-800">Entry added successfully!</p>
                                </div>
                            </div>
                        </div>
                    )}
                    {status === 'error' && (
                        <div className="rounded-md bg-red-50 p-4">
                            <div className="flex">
                                <div className="flex-shrink-0">
                                    <AlertCircle className="h-5 w-5 text-red-400" aria-hidden="true" />
                                </div>
                                <div className="ml-3">
                                    <p className="text-sm font-medium text-red-800">Failed to add entry. Please try again.</p>
                                </div>
                            </div>
                        </div>
                    )}
                </form>
            </div>
        </div>
    );
};

export default EntryPage;
