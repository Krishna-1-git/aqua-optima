import React, { useState } from "react";
import { SafePlace } from "../types";
import { API } from "../services/api";
import {
  Building2,
  Plus,
  Edit2,
  Trash2,
  MapPin,
  Phone,
  User,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Save,
  X
} from "lucide-react";

interface SafePlacesManagerProps {
  safePlaces: SafePlace[];
  onRefresh: () => void;
  onFocusLocation: (lat: number, lng: number) => void;
}

export const SafePlacesManager: React.FC<SafePlacesManagerProps> = ({
  safePlaces,
  onRefresh,
  onFocusLocation
}) => {
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPlace, setEditingPlace] = useState<SafePlace | null>(null);

  // Form State
  const [formData, setFormData] = useState<Partial<SafePlace>>({
    name: "",
    type: "Community Center",
    address: "",
    latitude: 16.5100,
    longitude: 80.6300,
    capacity: 400,
    current_occupancy: 0,
    contact_person: "",
    contact_number: "",
    facilities: ["Drinking Water", "Emergency Food", "Medical First Aid"],
    status: "Active"
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleOpenAdd = () => {
    setEditingPlace(null);
    setFormData({
      name: "",
      type: "Community Center",
      address: "",
      latitude: 16.5120,
      longitude: 80.6350,
      capacity: 400,
      current_occupancy: 0,
      contact_person: "",
      contact_number: "",
      facilities: ["Drinking Water", "Emergency Food", "Medical First Aid"],
      status: "Active"
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (place: SafePlace) => {
    setEditingPlace(place);
    setFormData({ ...place });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to remove this evacuation shelter?")) return;
    try {
      await API.deleteSafePlace(id);
      onRefresh();
    } catch (err: any) {
      alert("Error deleting: " + err.message);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (editingPlace) {
        await API.updateSafePlace(editingPlace.id, formData);
      } else {
        await API.addSafePlace(formData);
      }
      setIsModalOpen(false);
      onRefresh();
    } catch (err: any) {
      alert("Error saving: " + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFacilityToggle = (facility: string) => {
    const current = formData.facilities || [];
    if (current.includes(facility)) {
      setFormData({ ...formData, facilities: current.filter((f) => f !== facility) });
    } else {
      setFormData({ ...formData, facilities: [...current, facility] });
    }
  };

  const filteredPlaces = safePlaces.filter((p) => {
    if (filterStatus === "ALL") return true;
    return p.status === filterStatus;
  });

  const allFacilities = [
    "Drinking Water",
    "Emergency Food",
    "Medical First Aid",
    "Power Backup (DG)",
    "Helipad Access",
    "Women & Child Sanitation"
  ];

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
            <Building2 className="w-5 h-5 text-emerald-600" />
            <span>Evacuation Shelters &amp; Safe Places Management</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Real-time logistical management of flood relief centers, capacity tracking, and emergency officer contacts.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2 text-xs">
            <span className="text-slate-500">Filter Status:</span>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="text-xs px-2.5 py-1.5 border border-slate-300 rounded bg-white"
            >
              <option value="ALL">All Shelters</option>
              <option value="Active">Active Only</option>
              <option value="Full">Full (&gt;90%)</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          <button
            onClick={handleOpenAdd}
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Register Shelter</span>
          </button>
        </div>
      </div>

      {/* Grid of Shelter Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredPlaces.map((place) => {
          const occRatio = place.current_occupancy / Math.max(1, place.capacity);
          const isFull = occRatio >= 0.95;
          const isWarning = occRatio >= 0.85 && !isFull;
          const available = Math.max(0, place.capacity - place.current_occupancy);

          return (
            <div
              key={place.id}
              className="bg-white rounded-lg border border-slate-200 p-4 shadow-xs hover:border-blue-200 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 uppercase tracking-wide">
                      {place.type}
                    </span>
                    <h3 className="font-bold text-sm text-slate-900 mt-1">{place.name}</h3>
                  </div>

                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded ${
                      place.status === "Active"
                        ? "bg-emerald-100 text-emerald-800"
                        : place.status === "Full"
                        ? "bg-red-100 text-red-800"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {place.status}
                  </span>
                </div>

                <p className="text-xs text-slate-500 flex items-center space-x-1 mb-3">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{place.address}</span>
                </p>

                {/* Occupancy Bar */}
                <div className="space-y-1.5 mb-3 bg-slate-50 p-2.5 rounded border border-slate-100">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-600">Capacity Occupancy:</span>
                    <span
                      className={
                        isFull
                          ? "text-red-700 font-bold"
                          : isWarning
                          ? "text-amber-700 font-bold"
                          : "text-slate-800"
                      }
                    >
                      {place.current_occupancy} / {place.capacity} ({(occRatio * 100).toFixed(0)}%)
                    </span>
                  </div>

                  <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${
                        isFull ? "bg-red-600" : isWarning ? "bg-amber-500" : "bg-emerald-600"
                      }`}
                      style={{ width: `${Math.min(100, occRatio * 100)}%` }}
                    />
                  </div>

                  <div className="flex justify-between text-[11px] text-slate-500 pt-0.5">
                    <span>
                      Free Beds: <strong className="text-emerald-700">{available}</strong>
                    </span>
                    {isWarning && (
                      <span className="text-amber-700 font-bold flex items-center space-x-1">
                        <AlertTriangle className="w-3 h-3" />
                        <span>High Occupancy (&gt;85%)</span>
                      </span>
                    )}
                  </div>
                </div>

                {/* Facilities Tags */}
                <div className="flex flex-wrap gap-1 mb-3">
                  {place.facilities.map((fac, i) => (
                    <span
                      key={i}
                      className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200"
                    >
                      {fac}
                    </span>
                  ))}
                </div>

                {/* Contact Info */}
                <div className="text-xs text-slate-600 space-y-1 pt-2 border-t border-slate-100">
                  <div className="flex items-center space-x-1.5">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    <span>Officer: <strong>{place.contact_person}</strong></span>
                  </div>
                  <div className="flex items-center space-x-1.5">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    <span>Phone: <strong>{place.contact_number}</strong></span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-3 mt-3 border-t border-slate-100">
                <button
                  onClick={() => onFocusLocation(place.latitude, place.longitude)}
                  className="text-xs font-semibold text-blue-700 hover:text-blue-900 inline-flex items-center space-x-1"
                >
                  <MapPin className="w-3 h-3" />
                  <span>Show on Map</span>
                </button>

                <div className="flex items-center space-x-1">
                  <button
                    onClick={() => handleOpenEdit(place)}
                    title="Edit shelter details"
                    className="p-1.5 rounded hover:bg-slate-100 text-slate-600 hover:text-slate-900"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(place.id)}
                    title="Remove shelter"
                    className="p-1.5 rounded hover:bg-red-50 text-slate-400 hover:text-red-700"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[2000] bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-lg border border-slate-200 shadow-xl max-w-xl w-full p-5 overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="text-base font-bold text-slate-900">
                {editingPlace ? "Edit Shelter Details" : "Register New Safe Shelter"}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2 sm:col-span-1">
                  <label className="block font-medium text-slate-700 mb-1">Shelter Name</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                  />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="block font-medium text-slate-700 mb-1">Facility Type</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                  >
                    <option value="Community Center">Community Center</option>
                    <option value="Municipal School">Municipal School</option>
                    <option value="Indoor Stadium">Indoor Stadium</option>
                    <option value="Government College">Government College</option>
                    <option value="Disaster Relief Camp">Disaster Relief Camp</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Street Address</label>
                <input
                  type="text"
                  required
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Latitude</label>
                  <input
                    type="number"
                    step="0.0001"
                    required
                    value={formData.latitude}
                    onChange={(e) => setFormData({ ...formData, latitude: parseFloat(e.target.value) })}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Longitude</label>
                  <input
                    type="number"
                    step="0.0001"
                    required
                    value={formData.longitude}
                    onChange={(e) => setFormData({ ...formData, longitude: parseFloat(e.target.value) })}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Total Capacity</label>
                  <input
                    type="number"
                    required
                    value={formData.capacity}
                    onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) })}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Current Occupancy</label>
                  <input
                    type="number"
                    required
                    value={formData.current_occupancy}
                    onChange={(e) => setFormData({ ...formData, current_occupancy: parseInt(e.target.value) })}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                  >
                    <option value="Active">Active</option>
                    <option value="Full">Full</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Contact Officer</label>
                  <input
                    type="text"
                    required
                    value={formData.contact_person}
                    onChange={(e) => setFormData({ ...formData, contact_person: e.target.value })}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Emergency Phone</label>
                  <input
                    type="text"
                    required
                    value={formData.contact_number}
                    onChange={(e) => setFormData({ ...formData, contact_number: e.target.value })}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1.5">Facilities Available</label>
                <div className="grid grid-cols-2 gap-2">
                  {allFacilities.map((fac) => {
                    const checked = formData.facilities?.includes(fac);
                    return (
                      <label key={fac} className="flex items-center space-x-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => handleFacilityToggle(fac)}
                          className="rounded text-blue-600 focus:ring-blue-500"
                        />
                        <span className="text-slate-700">{fac}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3 py-1.5 rounded border border-slate-300 text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-1.5 rounded bg-blue-600 hover:bg-blue-700 text-white font-semibold flex items-center space-x-1.5"
                >
                  <Save className="w-4 h-4" />
                  <span>{editingPlace ? "Save Changes" : "Register Shelter"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
