// // import React, { useEffect, useRef, useState } from 'react';
// // import { Upload, Trash2, RefreshCw, MapPin, Navigation2 } from 'lucide-react';
// // import toast from 'react-hot-toast';
// // import { getAllRouteMaps, bulkUploadRouteMaps, deleteAllRouteMaps } from '../../services/apiroutemaps/apiroutemaps';

// // export default function RouteMapView() {
// //   const [locations, setLocations] = useState([]);
// //   const [loading, setLoading] = useState(false);
// //   const [showUploadModal, setShowUploadModal] = useState(false);
// //   const [selectedFile, setSelectedFile] = useState(null);
// //   const mapRef = useRef(null);
// //   const mapInstanceRef = useRef(null);
// //   const markersRef = useRef([]);
// //   const fileInputRef = useRef(null);

// //   // Load Leaflet library
// //   useEffect(() => {
// //     // Check if Leaflet is already loaded
// //     if (window.L) {
// //       initMap();
// //       loadLocations();
// //       return;
// //     }

// //     // Load Leaflet CSS
// //     const link = document.createElement('link');
// //     link.rel = 'stylesheet';
// //     link.href = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css';
// //     document.head.appendChild(link);

// //     // Load Leaflet JS
// //     const script = document.createElement('script');
// //     script.src = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js';
// //     script.async = true;
// //     script.onload = () => {
// //       console.log('Leaflet loaded successfully');
// //       initMap();
// //       loadLocations();
// //     };
// //     script.onerror = () => {
// //       console.error('Failed to load Leaflet');
// //       toast.error('Failed to load map library');
// //     };
// //     document.body.appendChild(script);

// //     return () => {
// //       if (mapInstanceRef.current) {
// //         mapInstanceRef.current.remove();
// //         mapInstanceRef.current = null;
// //       }
// //     };
// //   }, []);

// //   const initMap = () => {
// //     if (!window.L || mapInstanceRef.current || !mapRef.current) return;

// //     try {
// //       const map = window.L.map(mapRef.current, {
// //         center: [20.5937, 78.9629],
// //         zoom: 5,
// //         zoomControl: true
// //       });

// //       window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
// //         attribution: '© OpenStreetMap contributors',
// //         maxZoom: 18
// //       }).addTo(map);

// //       mapInstanceRef.current = map;
// //       console.log('Map initialized successfully');
// //     } catch (error) {
// //       console.error('Error initializing map:', error);
// //       toast.error('Error initializing map');
// //     }
// //   };
  

// //   const loadLocations = async () => {
// //     setLoading(true);
// //     try {
// //       const result = await getAllRouteMaps();
// //       if (result.success && result.data) {
// //         console.log(`Loaded ${result.data.length} locations`);
// //         setLocations(result.data);
// //         displayMarkers(result.data);
// //       }
// //     } catch (error) {
// //       console.error('Error loading locations:', error);
// //       toast.error('Error loading locations');
// //     }
// //     setLoading(false);
// //   };

// //   const displayMarkers = (data) => {
// //     if (!mapInstanceRef.current || !window.L) {
// //       console.warn('Map not ready for markers');
// //       return;
// //     }

// //     // Clear existing markers
// //     markersRef.current.forEach(marker => {
// //       try {
// //         mapInstanceRef.current.removeLayer(marker);
// //       } catch (e) {
// //         console.error('Error removing marker:', e);
// //       }
// //     });
// //     markersRef.current = [];

// //     if (data.length === 0) {
// //       console.log('No locations to display');
// //       return;
// //     }

// //     const bounds = [];
// //     let displayedCount = 0;

// //     data.forEach((location, index) => {
// //       try {
// //         const [lng, lat] = location.Location.coordinates;
        
// //         // Validate coordinates
// //         if (!lat || !lng || lat === 0 || lng === 0) {
// //           console.warn(`Invalid coordinates for ${location.Business_Name}`);
// //           return;
// //         }

// //         // Create custom marker icon
// //         const customIcon = window.L.divIcon({
// //           className: 'custom-marker',
// //           html: `<div style="background: #10b981; width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3); font-size: 12px;">${index + 1}</div>`,
// //           iconSize: [32, 32],
// //           iconAnchor: [16, 16],
// //           popupAnchor: [0, -16]
// //         });

// //         const marker = window.L.marker([lat, lng], { icon: customIcon }).addTo(mapInstanceRef.current);

// //         // Create popup content
// //         const address = location.Address || location.Current_Address_Line || 'N/A';
// //         const city = location.City || location.Current_Address_Locality || '';
// //         const state = location.State || location.Current_Address_State || '';
        
// //         const popupContent = `
// //           <div style="min-width: 220px; font-family: system-ui, -apple-system, sans-serif;">
// //             <div style="font-weight: 700; font-size: 15px; margin-bottom: 10px; color: #1f2937;">${location.Business_Name}</div>
// //             <div style="font-size: 13px; margin: 6px 0; color: #6b7280; display: flex; align-items: start; gap: 6px;">
// //               <span>📍</span>
// //               <span>${address}</span>
// //             </div>
// //             <div style="font-size: 13px; margin: 6px 0; color: #6b7280;">
// //               <span>🏙️</span> ${city}${state ? ', ' + state : ''}
// //             </div>
// //             <div style="font-size: 13px; margin: 6px 0; color: #6b7280;">
// //               <span>📞</span> ${location.Primary_Mobile || 'N/A'}
// //             </div>
// //             <button 
// //               onclick="window.open('https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}', '_blank')"
// //               style="background: #667eea; color: white; padding: 10px 16px; border: none; border-radius: 8px; font-size: 13px; font-weight: 600; cursor: pointer; margin-top: 12px; width: 100%; display: flex; align-items: center; justify-content: center; gap: 6px; transition: all 0.2s;"
// //               onmouseover="this.style.background='#5568d3'"
// //               onmouseout="this.style.background='#667eea'"
// //             >
// //               <span>🧭</span> Navigate Here
// //             </button>
// //           </div>
// //         `;

// //         marker.bindPopup(popupContent, {
// //           maxWidth: 300,
// //           className: 'custom-popup'
// //         });

// //         markersRef.current.push(marker);
// //         bounds.push([lat, lng]);
// //         displayedCount++;

// //       } catch (error) {
// //         console.error(`Error adding marker for ${location.Business_Name}:`, error);
// //       }
// //     });

// //     console.log(`Displayed ${displayedCount} markers out of ${data.length} locations`);

// //     // Fit map to show all markers
// //     if (bounds.length > 0) {
// //       try {
// //         mapInstanceRef.current.fitBounds(bounds, { padding: [50, 50] });
// //       } catch (error) {
// //         console.error('Error fitting bounds:', error);
// //       }
// //     }
// //   };

// //   const handleFileSelect = (e) => {
// //     const file = e.target.files[0];
// //     if (file) {
// //       const validTypes = [
// //         'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
// //         'application/vnd.ms-excel'
// //       ];

// //       if (!validTypes.includes(file.type)) {
// //         toast.error('Please upload a valid Excel file (.xlsx or .xls)');
// //         return;
// //       }

// //       if (file.size > 10 * 1024 * 1024) {
// //         toast.error('File size must be less than 10MB');
// //         return;
// //       }

// //       setSelectedFile(file);
// //     }
// //   };

// //   const handleUpload = async () => {
// //     if (!selectedFile) {
// //       toast.error('Please select a file first');
// //       return;
// //     }

// //     setLoading(true);
// //     const uploadToast = toast.loading('Uploading and geocoding addresses...');
    
// //     try {
// //       const result = await bulkUploadRouteMaps(selectedFile);

// //       if (result.success) {
// //         toast.success(
// //           `✓ Uploaded ${result.insertedCount} locations! ${result.geocodedCount} geocoded successfully.`,
// //           { id: uploadToast, duration: 5000 }
// //         );
// //         setShowUploadModal(false);
// //         setSelectedFile(null);
// //         if (fileInputRef.current) {
// //           fileInputRef.current.value = '';
// //         }
// //         loadLocations();
// //       } else {
// //         toast.error(result.message || 'Upload failed', { id: uploadToast });
// //       }
// //     } catch (error) {
// //       console.error('Upload error:', error);
// //       toast.error('Error uploading file', { id: uploadToast });
// //     }
// //     setLoading(false);
// //   };

// //   const handleDeleteAll = async () => {
// //     if (!window.confirm('⚠️ Are you sure you want to delete ALL locations? This cannot be undone.')) return;

// //     setLoading(true);
// //     try {
// //       const result = await deleteAllRouteMaps();
// //       if (result.success) {
// //         toast.success('All locations deleted');
// //         setLocations([]);
// //         displayMarkers([]);
// //       }
// //     } catch (error) {
// //       console.error('Delete error:', error);
// //       toast.error('Error deleting locations');
// //     }
// //     setLoading(false);
// //   };

// //   const downloadTemplate = () => {
// //     const headers = ['Business Name', 'Primary Mobile', 'State', 'City', 'Address'];
// //     const sampleRow = ['ABC Traders', '9876543210', 'Tamil Nadu', 'Chennai', '123 Main Street, Anna Nagar'];
// //     const csvContent = headers.join(',') + '\n' + sampleRow.join(',');
// //     const blob = new Blob([csvContent], { type: 'text/csv' });
// //     const url = window.URL.createObjectURL(blob);
// //     const a = document.createElement('a');
// //     a.href = url;
// //     a.download = 'route_maps_template.csv';
// //     a.click();
// //     window.URL.revokeObjectURL(url);
// //     toast.success('Template downloaded');
// //   };

// //   return (
// //     <div className="h-screen flex flex-col">
// //       {/* Header */}
// //       <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white p-5 shadow-xl">
// //         <h1 className="text-2xl font-bold flex items-center gap-2">
// //           <MapPin className="w-7 h-7" />
// //           Route Maps Navigator
// //         </h1>
// //         <p className="text-sm opacity-95 mt-1">Upload locations and navigate with ease</p>
// //       </div>

// //       {/* Controls */}
// //       <div className="bg-white border-b shadow-sm p-4 flex gap-3 items-center flex-wrap">
// //         <button
// //           onClick={() => setShowUploadModal(true)}
// //           disabled={loading}
// //           className="bg-green-500 hover:bg-green-600 disabled:bg-gray-400 text-white px-5 py-2.5 rounded-lg font-semibold flex items-center gap-2 transition-all hover:shadow-lg disabled:cursor-not-allowed"
// //         >
// //           <Upload className="w-4 h-4" />
// //           Upload Excel
// //         </button>

// //         <button
// //           onClick={loadLocations}
// //           disabled={loading}
// //           className="bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white px-5 py-2.5 rounded-lg font-semibold flex items-center gap-2 transition-all hover:shadow-lg disabled:cursor-not-allowed"
// //         >
// //           <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
// //           Refresh
// //         </button>

// //         <button
// //           onClick={handleDeleteAll}
// //           disabled={loading || locations.length === 0}
// //           className="bg-red-500 hover:bg-red-600 disabled:bg-gray-400 text-white px-5 py-2.5 rounded-lg font-semibold flex items-center gap-2 transition-all hover:shadow-lg disabled:cursor-not-allowed"
// //         >
// //           <Trash2 className="w-4 h-4" />
// //           Clear All
// //         </button>

// //         <div className="ml-auto flex items-center gap-3 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 px-4 py-2 rounded-lg">
// //           <div className="flex items-center gap-2">
// //             <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
// //             <span className="font-semibold text-gray-700">{locations.length} Locations</span>
// //           </div>
// //         </div>
// //       </div>

// //       {/* Map Container */}
// //       <div className="flex-1 relative bg-gray-100">
// //         <div ref={mapRef} className="absolute inset-0" style={{ zIndex: 1 }} />
        
// //         {loading && (
// //           <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-10">
// //             <div className="bg-white rounded-xl p-6 shadow-2xl">
// //               <div className="animate-spin rounded-full h-12 w-12 border-4 border-indigo-200 border-t-indigo-600 mx-auto mb-4"></div>
// //               <div className="text-center font-semibold text-gray-700">Loading map...</div>
// //             </div>
// //           </div>
// //         )}

// //         {!loading && locations.length === 0 && (
// //           <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
// //             <div className="bg-white rounded-xl p-8 shadow-xl text-center max-w-md">
// //               <div className="text-6xl mb-4">📍</div>
// //               <h3 className="text-xl font-bold text-gray-900 mb-2">No Locations Yet</h3>
// //               <p className="text-gray-600 mb-4">Upload your Excel file to see locations on the map</p>
// //               <button
// //                 onClick={() => setShowUploadModal(true)}
// //                 className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg font-semibold pointer-events-auto"
// //               >
// //                 Upload Excel File
// //               </button>
// //             </div>
// //           </div>
// //         )}
// //       </div>

// //       {/* Upload Modal */}
// //       {showUploadModal && (
// //         <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
// //           <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl">
// //             <h2 className="text-2xl font-bold mb-4 text-gray-900">Upload Location Data</h2>

// //             <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4 text-sm">
// //               <div className="font-semibold text-blue-900 mb-2">ℹ️ Template & Requirements</div>
// //               <div className="text-blue-800 mb-2">
// //                 <span className="underline cursor-pointer font-semibold" onClick={downloadTemplate}>
// //                   Download template here
// //                 </span>
// //               </div>
// //               <div className="text-blue-700 text-xs space-y-1">
// //                 <div>• Required: Business Name, Primary Mobile, State, City, Address</div>
// //                 <div>• Addresses will be auto-geocoded (takes ~2 sec per location)</div>
// //               </div>
// //             </div>

// //             <div className="border-2 border-dashed border-gray-300 rounded-xl p-10 text-center cursor-pointer hover:border-indigo-500 hover:bg-indigo-50 transition-all"
// //               onClick={() => fileInputRef.current?.click()}
// //             >
// //               <input
// //                 ref={fileInputRef}
// //                 type="file"
// //                 accept=".xlsx,.xls"
// //                 onChange={handleFileSelect}
// //                 className="hidden"
// //               />

// //               {selectedFile ? (
// //                 <div>
// //                   <div className="text-5xl mb-3">✓</div>
// //                   <div className="font-bold text-gray-900">{selectedFile.name}</div>
// //                   <div className="text-sm text-green-600 mt-2 font-semibold">Ready to upload</div>
// //                   <div className="text-xs text-gray-500 mt-1">
// //                     {(selectedFile.size / 1024).toFixed(2)} KB
// //                   </div>
// //                 </div>
// //               ) : (
// //                 <div>
// //                   <div className="text-5xl mb-3">📁</div>
// //                   <div className="font-bold text-gray-900 mb-1">Click to upload</div>
// //                   <div className="text-sm text-gray-500">or drag and drop</div>
// //                   <div className="text-xs text-gray-400 mt-2">Excel files only (.xlsx, .xls) • Max 10MB</div>
// //                 </div>
// //               )}
// //             </div>

// //             <div className="flex gap-3 mt-6">
// //               <button
// //                 onClick={() => {
// //                   setShowUploadModal(false);
// //                   setSelectedFile(null);
// //                   if (fileInputRef.current) {
// //                     fileInputRef.current.value = '';
// //                   }
// //                 }}
// //                 disabled={loading}
// //                 className="flex-1 px-4 py-3 bg-gray-200 hover:bg-gray-300 disabled:bg-gray-100 rounded-lg font-semibold transition-all disabled:cursor-not-allowed"
// //               >
// //                 Cancel
// //               </button>
// //               <button
// //                 onClick={handleUpload}
// //                 disabled={!selectedFile || loading}
// //                 className="flex-1 px-4 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white rounded-lg font-semibold transition-all disabled:cursor-not-allowed"
// //               >
// //                 {loading ? 'Uploading...' : 'Upload'}
// //               </button>
// //             </div>
// //           </div>
// //         </div>
// //       )}

// //       {/* Custom styles for map popups */}
// //       <style>{`
// //         .custom-popup .leaflet-popup-content-wrapper {
// //           border-radius: 12px;
// //           box-shadow: 0 10px 40px rgba(0,0,0,0.2);
// //         }
// //         .custom-popup .leaflet-popup-tip {
// //           display: none;
// //         }
// //       `}</style>
// //     </div>
// //   );
// // }


// import React, { useEffect, useRef, useState } from 'react';
// import { Upload, Trash2, RefreshCw, MapPin, Navigation2, Filter, X, Target } from 'lucide-react';
// import toast from 'react-hot-toast';
// import { getAllRouteMaps, bulkUploadRouteMaps, deleteAllRouteMaps } from '../../services/apiroutemaps/apiroutemaps';

// export default function RouteMapView() {
//   const [locations, setLocations] = useState([]);
//   const [filteredLocations, setFilteredLocations] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [showUploadModal, setShowUploadModal] = useState(false);
//   const [selectedFile, setSelectedFile] = useState(null);
//   const [currentLocation, setCurrentLocation] = useState(null);
//   const [gettingLocation, setGettingLocation] = useState(false);
  
//   // Filter states
//   const [selectedState, setSelectedState] = useState('');
//   const [selectedCity, setSelectedCity] = useState('');
//   const [states, setStates] = useState([]);
//   const [cities, setCities] = useState([]);
//   const [showFilters, setShowFilters] = useState(false);
  
//   const mapRef = useRef(null);
//   const mapInstanceRef = useRef(null);
//   const markersRef = useRef([]);
//   const currentLocationMarkerRef = useRef(null);
//   const routeLayerRef = useRef(null);
//   const fileInputRef = useRef(null);

//   // Load Leaflet library
//   useEffect(() => {
//     if (window.L) {
//       initMap();
//       loadLocations();
//       return;
//     }

//     const link = document.createElement('link');
//     link.rel = 'stylesheet';
//     link.href = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css';
//     document.head.appendChild(link);

//     const script = document.createElement('script');
//     script.src = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js';
//     script.async = true;
//     script.onload = () => {
//       console.log('Leaflet loaded successfully');
//       initMap();
//       loadLocations();
//     };
//     script.onerror = () => {
//       console.error('Failed to load Leaflet');
//       toast.error('Failed to load map library');
//     };
//     document.body.appendChild(script);

//     return () => {
//       if (mapInstanceRef.current) {
//         mapInstanceRef.current.remove();
//         mapInstanceRef.current = null;
//       }
//     };
//   }, []);

//   // Extract unique states and cities
//   useEffect(() => {
//     if (locations.length > 0) {
//       const stateSet = new Map();
//       locations.forEach(loc => {
//         const state = loc.State || loc.Current_Address_State;
//         if (state) {
//           const stateUpper = state.trim().toUpperCase();
//           if (!stateSet.has(stateUpper)) {
//             stateSet.set(stateUpper, state.trim());
//           }
//         }
//       });
//       const uniqueStates = Array.from(stateSet.values()).sort();
//       setStates(uniqueStates);
//       console.log(`Found ${uniqueStates.length} unique states:`, uniqueStates);
//     }
//   }, [locations]);

//   // Update cities when state changes
//   useEffect(() => {
//     if (selectedState) {
//       const citySet = new Map();
//       locations.forEach(loc => {
//         const state = loc.State || loc.Current_Address_State || '';
//         if (state.trim().toUpperCase() === selectedState.trim().toUpperCase()) {
//           const city = loc.City || loc.Current_Address_Locality;
//           if (city) {
//             const cityUpper = city.trim().toUpperCase();
//             if (!citySet.has(cityUpper)) {
//               citySet.set(cityUpper, city.trim());
//             }
//           }
//         }
//       });
//       const uniqueCities = Array.from(citySet.values()).sort();
//       setCities(uniqueCities);
//       console.log(`Found ${uniqueCities.length} cities in ${selectedState}:`, uniqueCities);
//     } else {
//       setCities([]);
//       setSelectedCity('');
//     }
//   }, [selectedState, locations]);

//   // Apply filters
//   useEffect(() => {
//     let filtered = [...locations];
    
//     if (selectedState) {
//       filtered = filtered.filter(loc => {
//         const state = loc.State || loc.Current_Address_State || '';
//         return state.trim().toUpperCase() === selectedState.trim().toUpperCase();
//       });
//     }
    
//     if (selectedCity) {
//       filtered = filtered.filter(loc => {
//         const city = loc.City || loc.Current_Address_Locality || '';
//         return city.trim().toUpperCase() === selectedCity.trim().toUpperCase();
//       });
//     }
    
//     console.log(`Filtered locations: ${filtered.length} out of ${locations.length}`);
//     setFilteredLocations(filtered);
    
//     // If we have current location and filters applied, optimize route
//     if (currentLocation && (selectedState || selectedCity)) {
//       const optimized = optimizeRoute(currentLocation, filtered);
//       displayMarkers(optimized);
//     } else {
//       displayMarkers(filtered);
//     }
//   }, [selectedState, selectedCity, locations, currentLocation]);

//   const initMap = () => {
//     if (!window.L || mapInstanceRef.current || !mapRef.current) return;

//     try {
//       const map = window.L.map(mapRef.current, {
//         center: [20.5937, 78.9629],
//         zoom: 5,
//         zoomControl: true
//       });

//       window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
//         attribution: '© OpenStreetMap contributors',
//         maxZoom: 18
//       }).addTo(map);

//       mapInstanceRef.current = map;
//       console.log('Map initialized successfully');
//     } catch (error) {
//       console.error('Error initializing map:', error);
//       toast.error('Error initializing map');
//     }
//   };

//   const loadLocations = async () => {
//     setLoading(true);
//     try {
//       const result = await getAllRouteMaps();
//       if (result.success && result.data) {
//         console.log(`Loaded ${result.data.length} locations`);
//         setLocations(result.data);
//         setFilteredLocations(result.data);
//         displayMarkers(result.data);
//       }
//     } catch (error) {
//       console.error('Error loading locations:', error);
//       toast.error('Error loading locations');
//     }
//     setLoading(false);
//   };

//   // Get current location
//   const getCurrentLocation = () => {
//     if (!navigator.geolocation) {
//       toast.error('Geolocation is not supported by your browser');
//       return;
//     }

//     setGettingLocation(true);
//     toast.loading('Getting your location...', { id: 'location' });

//     navigator.geolocation.getCurrentPosition(
//       (position) => {
//         const { latitude, longitude } = position.coords;
//         setCurrentLocation({ lat: latitude, lng: longitude });
        
//         // Add marker for current location
//         if (mapInstanceRef.current && window.L) {
//           if (currentLocationMarkerRef.current) {
//             mapInstanceRef.current.removeLayer(currentLocationMarkerRef.current);
//           }

//           const currentIcon = window.L.divIcon({
//             className: 'current-location-marker',
//             html: `<div style="background: #ef4444; width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; border: 4px solid white; box-shadow: 0 4px 12px rgba(239,68,68,0.5); animation: pulse 2s infinite;">
//               <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
//                 <circle cx="12" cy="12" r="3"/>
//                 <path d="M12 2L12 6M12 18L12 22M2 12L6 12M18 12L22 12"/>
//               </svg>
//             </div>`,
//             iconSize: [40, 40],
//             iconAnchor: [20, 20]
//           });

//           const marker = window.L.marker([latitude, longitude], { icon: currentIcon })
//             .addTo(mapInstanceRef.current);
          
//           marker.bindPopup(`
//             <div style="font-family: system-ui, -apple-system, sans-serif; text-align: center;">
//               <div style="font-weight: 700; font-size: 15px; margin-bottom: 8px; color: #1f2937;">📍 Your Current Location</div>
//               <div style="font-size: 13px; color: #6b7280;">Lat: ${latitude.toFixed(6)}</div>
//               <div style="font-size: 13px; color: #6b7280;">Lng: ${longitude.toFixed(6)}</div>
//             </div>
//           `);

//           currentLocationMarkerRef.current = marker;
          
//           // Center map on current location
//           mapInstanceRef.current.setView([latitude, longitude], 12);
          
//           // If filters are applied, optimize route
//           if (selectedState || selectedCity) {
//             const optimized = optimizeRoute({ lat: latitude, lng: longitude }, filteredLocations);
//             displayMarkers(optimized);
//           }
//         }

//         toast.success('Location found! Select filters to see optimized route.', { id: 'location' });
//         setGettingLocation(false);
//       },
//       (error) => {
//         console.error('Error getting location:', error);
//         toast.error('Could not get your location. Please enable location services.', { id: 'location' });
//         setGettingLocation(false);
//       },
//       { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
//     );
//   };

//   // Calculate distance between two points (Haversine formula)
//   const calculateDistance = (lat1, lon1, lat2, lon2) => {
//     const R = 6371; // Earth's radius in km
//     const dLat = (lat2 - lat1) * Math.PI / 180;
//     const dLon = (lon2 - lon1) * Math.PI / 180;
//     const a = 
//       Math.sin(dLat / 2) * Math.sin(dLat / 2) +
//       Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
//       Math.sin(dLon / 2) * Math.sin(dLon / 2);
//     const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
//     return R * c;
//   };

//   // Optimize route using nearest neighbor algorithm
//   const optimizeRoute = (start, locationsToVisit) => {
//     if (!start || locationsToVisit.length === 0) return locationsToVisit;

//     const optimized = [];
//     const remaining = [...locationsToVisit];
//     let currentPos = start;

//     while (remaining.length > 0) {
//       let nearest = null;
//       let nearestDistance = Infinity;
//       let nearestIndex = -1;

//       remaining.forEach((location, index) => {
//         const [lng, lat] = location.Location.coordinates;
//         if (lat === 0 && lng === 0) return; // Skip invalid coordinates
        
//         const distance = calculateDistance(currentPos.lat, currentPos.lng, lat, lng);
        
//         if (distance < nearestDistance) {
//           nearestDistance = distance;
//           nearest = location;
//           nearestIndex = index;
//         }
//       });

//       if (nearest) {
//         optimized.push({
//           ...nearest,
//           distanceFromPrevious: nearestDistance
//         });
//         const [lng, lat] = nearest.Location.coordinates;
//         currentPos = { lat, lng };
//         remaining.splice(nearestIndex, 1);
//       } else {
//         break;
//       }
//     }

//     console.log(`Route optimized: ${optimized.length} locations in order`);
//     return optimized;
//   };

//   const displayMarkers = (data) => {
//     if (!mapInstanceRef.current || !window.L) {
//       console.warn('Map not ready for markers');
//       return;
//     }

//     // Clear existing markers
//     markersRef.current.forEach(marker => {
//       try {
//         mapInstanceRef.current.removeLayer(marker);
//       } catch (e) {
//         console.error('Error removing marker:', e);
//       }
//     });
//     markersRef.current = [];

//     // Clear existing route
//     if (routeLayerRef.current) {
//       mapInstanceRef.current.removeLayer(routeLayerRef.current);
//       routeLayerRef.current = null;
//     }

//     if (data.length === 0) {
//       console.log('No locations to display');
//       return;
//     }

//     const bounds = [];
//     let displayedCount = 0;
//     const routeCoordinates = [];

//     // Add current location to route if available
//     if (currentLocation) {
//       routeCoordinates.push([currentLocation.lat, currentLocation.lng]);
//       bounds.push([currentLocation.lat, currentLocation.lng]);
//     }

//     data.forEach((location, index) => {
//       try {
//         const [lng, lat] = location.Location.coordinates;
        
//         // Strict validation for coordinates
//         const latNum = parseFloat(lat);
//         const lngNum = parseFloat(lng);
        
//         if (!lat || !lng || isNaN(latNum) || isNaN(lngNum) || latNum === 0 || lngNum === 0) {
//           console.warn(`Skipping ${location.Business_Name}: Invalid coordinates [${lng}, ${lat}]`);
//           return;
//         }

//         // Additional validation: check if coordinates are within valid ranges
//         if (latNum < -90 || latNum > 90 || lngNum < -180 || lngNum > 180) {
//           console.warn(`Skipping ${location.Business_Name}: Coordinates out of range [${lng}, ${lat}]`);
//           return;
//         }

//         // Different colors based on whether route is optimized
//         const markerColor = currentLocation ? '#10b981' : '#667eea';
        
//         const customIcon = window.L.divIcon({
//           className: 'custom-marker',
//           html: `<div style="background: ${markerColor}; width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; border: 3px solid white; box-shadow: 0 3px 10px rgba(0,0,0,0.3); font-size: 13px;">${index + 1}</div>`,
//           iconSize: [36, 36],
//           iconAnchor: [18, 18],
//           popupAnchor: [0, -18]
//         });

//         const marker = window.L.marker([latNum, lngNum], { icon: customIcon }).addTo(mapInstanceRef.current);

//         const address = location.Address || location.Current_Address_Line || 'N/A';
//         const city = location.City || location.Current_Address_Locality || '';
//         const state = location.State || location.Current_Address_State || '';
        
//         const distanceInfo = location.distanceFromPrevious 
//           ? `<div style="background: #10b981; color: white; padding: 6px 10px; border-radius: 6px; font-size: 12px; font-weight: 600; margin-bottom: 8px;">
//               📍 ${location.distanceFromPrevious.toFixed(2)} km from previous
//             </div>`
//           : '';
        
//         const popupContent = `
//           <div style="min-width: 240px; font-family: system-ui, -apple-system, sans-serif;">
//             <div style="background: ${markerColor}; color: white; padding: 8px 12px; margin: -12px -12px 12px -12px; border-radius: 8px 8px 0 0; font-weight: 700; font-size: 14px;">
//               Stop #${index + 1}
//             </div>
//             ${distanceInfo}
//             <div style="font-weight: 700; font-size: 15px; margin-bottom: 10px; color: #1f2937;">${location.Business_Name}</div>
//             <div style="font-size: 13px; margin: 6px 0; color: #6b7280; display: flex; align-items: start; gap: 6px;">
//               <span>📍</span>
//               <span>${address}</span>
//             </div>
//             <div style="font-size: 13px; margin: 6px 0; color: #6b7280;">
//               <span>🏙️</span> ${city}${state ? ', ' + state : ''}
//             </div>
//             <div style="font-size: 13px; margin: 6px 0; color: #6b7280;">
//               <span>📞</span> ${location.Primary_Mobile || 'N/A'}
//             </div>
//             <button 
//               onclick="window.open('https://www.google.com/maps/dir/?api=1&destination=${latNum},${lngNum}', '_blank')"
//               style="background: ${markerColor}; color: white; padding: 10px 16px; border: none; border-radius: 8px; font-size: 13px; font-weight: 600; cursor: pointer; margin-top: 12px; width: 100%; display: flex; align-items: center; justify-content: center; gap: 6px; transition: all 0.2s;"
//               onmouseover="this.style.opacity='0.9'"
//               onmouseout="this.style.opacity='1'"
//             >
//               <span>🧭</span> Navigate Here
//             </button>
//             <button 
//               onclick="window.open('geo:${latNum},${lngNum}?q=${latNum},${lngNum}(${location.Business_Name.replace(/'/g, '')})', '_blank')"
//               style="background: #3b82f6; color: white; padding: 8px 16px; border: none; border-radius: 8px; font-size: 12px; font-weight: 600; cursor: pointer; margin-top: 8px; width: 100%; display: flex; align-items: center; justify-content: center; gap: 6px; transition: all 0.2s;"
//               onmouseover="this.style.opacity='0.9'"
//               onmouseout="this.style.opacity='1'"
//             >
//               <span>📱</span> Open in Maps App
//             </button>
//           </div>
//         `;

//         marker.bindPopup(popupContent, {
//           maxWidth: 300,
//           className: 'custom-popup'
//         });

//         markersRef.current.push(marker);
//         bounds.push([latNum, lngNum]);
//         routeCoordinates.push([latNum, lngNum]);
//         displayedCount++;

//       } catch (error) {
//         console.error(`Error adding marker for ${location.Business_Name}:`, error);
//       }
//     });

//     // Draw route line if there are multiple points
//     if (routeCoordinates.length > 1 && currentLocation) {
//       routeLayerRef.current = window.L.polyline(routeCoordinates, {
//         color: '#10b981',
//         weight: 3,
//         opacity: 0.7,
//         dashArray: '10, 10',
//         lineJoin: 'round'
//       }).addTo(mapInstanceRef.current);
//     }

//     console.log(`Displayed ${displayedCount} markers out of ${data.length} locations`);

//     if (bounds.length > 0) {
//       try {
//         mapInstanceRef.current.fitBounds(bounds, { padding: [50, 50] });
//       } catch (error) {
//         console.error('Error fitting bounds:', error);
//       }
//     }
//   };

//   const clearFilters = () => {
//     setSelectedState('');
//     setSelectedCity('');
//   };

//   const handleFileSelect = (e) => {
//     const file = e.target.files[0];
//     if (file) {
//       const validTypes = [
//         'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
//         'application/vnd.ms-excel'
//       ];

//       if (!validTypes.includes(file.type)) {
//         toast.error('Please upload a valid Excel file (.xlsx or .xls)');
//         return;
//       }

//       if (file.size > 10 * 1024 * 1024) {
//         toast.error('File size must be less than 10MB');
//         return;
//       }

//       setSelectedFile(file);
//     }
//   };

//   const handleUpload = async () => {
//     if (!selectedFile) {
//       toast.error('Please select a file first');
//       return;
//     }

//     setLoading(true);
//     const uploadToast = toast.loading('Uploading and geocoding addresses...');
    
//     try {
//       const result = await bulkUploadRouteMaps(selectedFile);

//       if (result.success) {
//         toast.success(
//           `✓ Uploaded ${result.insertedCount} locations! ${result.geocodedCount} geocoded successfully.`,
//           { id: uploadToast, duration: 5000 }
//         );
//         setShowUploadModal(false);
//         setSelectedFile(null);
//         if (fileInputRef.current) {
//           fileInputRef.current.value = '';
//         }
//         loadLocations();
//       } else {
//         toast.error(result.message || 'Upload failed', { id: uploadToast });
//       }
//     } catch (error) {
//       console.error('Upload error:', error);
//       toast.error('Error uploading file', { id: uploadToast });
//     }
//     setLoading(false);
//   };

//   const handleDeleteAll = async () => {
//     if (!window.confirm('⚠️ Are you sure you want to delete ALL locations? This cannot be undone.')) return;

//     setLoading(true);
//     try {
//       const result = await deleteAllRouteMaps();
//       if (result.success) {
//         toast.success('All locations deleted');
//         setLocations([]);
//         setFilteredLocations([]);
//         displayMarkers([]);
//       }
//     } catch (error) {
//       console.error('Delete error:', error);
//       toast.error('Error deleting locations');
//     }
//     setLoading(false);
//   };

//   const downloadTemplate = () => {
//     const headers = ['Business Name', 'Primary Mobile', 'State', 'City', 'Address'];
//     const sampleRow = ['ABC Traders', '9876543210', 'Tamil Nadu', 'Chennai', '123 Main Street, Anna Nagar'];
//     const csvContent = headers.join(',') + '\n' + sampleRow.join(',');
//     const blob = new Blob([csvContent], { type: 'text/csv' });
//     const url = window.URL.createObjectURL(blob);
//     const a = document.createElement('a');
//     a.href = url;
//     a.download = 'route_maps_template.csv';
//     a.click();
//     window.URL.revokeObjectURL(url);
//     toast.success('Template downloaded');
//   };

//   return (
//     <div className="h-screen flex flex-col">
//       {/* Header */}
//       <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white p-5 shadow-xl">
//         <h1 className="text-2xl font-bold flex items-center gap-2">
//           <MapPin className="w-7 h-7" />
//           Route Maps Navigator
//         </h1>
//         <p className="text-sm opacity-95 mt-1">Plan your route with optimized customer visits</p>
//       </div>

//       {/* Controls */}
//       <div className="bg-white border-b shadow-sm p-4 space-y-3">
//         {/* Primary Controls */}
//         <div className="flex gap-3 items-center flex-wrap">
//           <button
//             onClick={() => setShowUploadModal(true)}
//             disabled={loading}
//             className="bg-green-500 hover:bg-green-600 disabled:bg-gray-400 text-white px-5 py-2.5 rounded-lg font-semibold flex items-center gap-2 transition-all hover:shadow-lg disabled:cursor-not-allowed"
//           >
//             <Upload className="w-4 h-4" />
//             Upload Excel
//           </button>

//           <button
//             onClick={loadLocations}
//             disabled={loading}
//             className="bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white px-5 py-2.5 rounded-lg font-semibold flex items-center gap-2 transition-all hover:shadow-lg disabled:cursor-not-allowed"
//           >
//             <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
//             Refresh
//           </button>

//           <button
//             onClick={getCurrentLocation}
//             disabled={gettingLocation}
//             className="bg-red-500 hover:bg-red-600 disabled:bg-gray-400 text-white px-5 py-2.5 rounded-lg font-semibold flex items-center gap-2 transition-all hover:shadow-lg disabled:cursor-not-allowed"
//           >
//             <Target className={`w-4 h-4 ${gettingLocation ? 'animate-pulse' : ''}`} />
//             {currentLocation ? 'Update Location' : 'Get My Location'}
//           </button>

//           <button
//             onClick={() => setShowFilters(!showFilters)}
//             className="bg-purple-500 hover:bg-purple-600 text-white px-5 py-2.5 rounded-lg font-semibold flex items-center gap-2 transition-all hover:shadow-lg"
//           >
//             <Filter className="w-4 h-4" />
//             Filters {(selectedState || selectedCity) && '✓'}
//           </button>

//           <button
//             onClick={handleDeleteAll}
//             disabled={loading || locations.length === 0}
//             className="bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white px-5 py-2.5 rounded-lg font-semibold flex items-center gap-2 transition-all hover:shadow-lg disabled:cursor-not-allowed"
//           >
//             <Trash2 className="w-4 h-4" />
//             Clear All
//           </button>

//           <div className="ml-auto flex items-center gap-3 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 px-4 py-2 rounded-lg">
//             <div className="flex items-center gap-2">
//               <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
//               <span className="font-semibold text-gray-700">{filteredLocations.length}/{locations.length} Locations</span>
//             </div>
//           </div>
//         </div>

//         {/* Filter Panel */}
//         {showFilters && (
//           <div className="bg-gradient-to-r from-purple-50 to-indigo-50 border border-purple-200 rounded-lg p-4">
//             <div className="flex items-center gap-4 flex-wrap">
//               <div className="flex-1 min-w-[200px]">
//                 <label className="block text-sm font-semibold text-gray-700 mb-2">State</label>
//                 <select
//                   value={selectedState}
//                   onChange={(e) => setSelectedState(e.target.value)}
//                   className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
//                 >
//                   <option value="">All States</option>
//                   {states.map(state => (
//                     <option key={state} value={state}>{state}</option>
//                   ))}
//                 </select>
//               </div>

//               <div className="flex-1 min-w-[200px]">
//                 <label className="block text-sm font-semibold text-gray-700 mb-2">City</label>
//                 <select
//                   value={selectedCity}
//                   onChange={(e) => setSelectedCity(e.target.value)}
//                   disabled={!selectedState}
//                   className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent disabled:bg-gray-100"
//                 >
//                   <option value="">All Cities</option>
//                   {cities.map(city => (
//                     <option key={city} value={city}>{city}</option>
//                   ))}
//                 </select>
//               </div>

//               {(selectedState || selectedCity) && (
//                 <button
//                   onClick={clearFilters}
//                   className="bg-white hover:bg-gray-100 text-gray-700 px-4 py-2 rounded-lg font-semibold flex items-center gap-2 border border-gray-300 transition-all mt-6"
//                 >
//                   <X className="w-4 h-4" />
//                   Clear
//                 </button>
//               )}
//             </div>

//             {currentLocation && (selectedState || selectedCity) && filteredLocations.length > 0 && (
//               <div className="mt-4 bg-green-100 border border-green-300 rounded-lg p-3">
//                 <div className="flex items-center gap-2 text-green-800 font-semibold">
//                   <Navigation2 className="w-5 h-5" />
//                   <span>Route optimized from your current location!</span>
//                 </div>
//                 <p className="text-sm text-green-700 mt-1">
//                   Locations are sorted by nearest distance. Follow the numbered markers for the optimal route.
//                 </p>
//               </div>
//             )}

//             {!currentLocation && (selectedState || selectedCity) && (
//               <div className="mt-4 bg-yellow-100 border border-yellow-300 rounded-lg p-3">
//                 <div className="flex items-center gap-2 text-yellow-800 font-semibold">
//                   <Target className="w-5 h-5" />
//                   <span>Click "Get My Location" to optimize your route!</span>
//                 </div>
//               </div>
//             )}
//           </div>
//         )}
//       </div>

//       {/* Map Container */}
//       <div className="flex-1 relative bg-gray-100">
//         <div ref={mapRef} className="absolute inset-0" style={{ zIndex: 1 }} />
        
//         {loading && (
//           <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-10">
//             <div className="bg-white rounded-xl p-6 shadow-2xl">
//               <div className="animate-spin rounded-full h-12 w-12 border-4 border-indigo-200 border-t-indigo-600 mx-auto mb-4"></div>
//               <div className="text-center font-semibold text-gray-700">Loading map...</div>
//             </div>
//           </div>
//         )}

//         {!loading && filteredLocations.length === 0 && locations.length > 0 && (
//           <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
//             <div className="bg-white rounded-xl p-8 shadow-xl text-center max-w-md">
//               <div className="text-6xl mb-4">🔍</div>
//               <h3 className="text-xl font-bold text-gray-900 mb-2">No Matching Locations</h3>
//               <p className="text-gray-600 mb-4">Try adjusting your filters to see results</p>
//               <button
//                 onClick={clearFilters}
//                 className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg font-semibold pointer-events-auto"
//               >
//                 Clear Filters
//               </button>
//             </div>
//           </div>
//         )}

//         {!loading && locations.length === 0 && (
//           <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
//             <div className="bg-white rounded-xl p-8 shadow-xl text-center max-w-md">
//               <div className="text-6xl mb-4">📍</div>
//               <h3 className="text-xl font-bold text-gray-900 mb-2">No Locations Yet</h3>
//               <p className="text-gray-600 mb-4">Upload your Excel file to see locations on the map</p>
//               <button
//                 onClick={() => setShowUploadModal(true)}
//                 className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg font-semibold pointer-events-auto"
//               >
//                 Upload Excel File
//               </button>
//             </div>
//           </div>
//         )}
//       </div>

//       {/* Upload Modal */}
//       {showUploadModal && (
//         <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
//           <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl">
//             <h2 className="text-2xl font-bold mb-4 text-gray-900">Upload Location Data</h2>

//             <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4 text-sm">
//               <div className="font-semibold text-blue-900 mb-2">ℹ️ Template & Requirements</div>
//               <div className="text-blue-800 mb-2">
//                 <span className="underline cursor-pointer font-semibold" onClick={downloadTemplate}>
//                   Download template here
//                 </span>
//               </div>
//               <div className="text-blue-700 text-xs space-y-1">
//                 <div>• Required: Business Name, Primary Mobile, State, City, Address</div>
//                 <div>• Addresses will be auto-geocoded (takes ~2 sec per location)</div>
//               </div>
//             </div>

//             <div className="border-2 border-dashed border-gray-300 rounded-xl p-10 text-center cursor-pointer hover:border-indigo-500 hover:bg-indigo-50 transition-all"
//               onClick={() => fileInputRef.current?.click()}
//             >
//               <input
//                 ref={fileInputRef}
//                 type="file"
//                 accept=".xlsx,.xls"
//                 onChange={handleFileSelect}
//                 className="hidden"
//               />

//               {selectedFile ? (
//                 <div>
//                   <div className="text-5xl mb-3">✓</div>
//                   <div className="font-bold text-gray-900">{selectedFile.name}</div>
//                   <div className="text-sm text-green-600 mt-2 font-semibold">Ready to upload</div>
//                   <div className="text-xs text-gray-500 mt-1">
//                     {(selectedFile.size / 1024).toFixed(2)} KB
//                   </div>
//                 </div>
//               ) : (
//                 <div>
//                   <div className="text-5xl mb-3">📁</div>
//                   <div className="font-bold text-gray-900 mb-1">Click to upload</div>
//                   <div className="text-sm text-gray-500">or drag and drop</div>
//                   <div className="text-xs text-gray-400 mt-2">Excel files only (.xlsx, .xls) • Max 10MB</div>
//                 </div>
//               )}
//             </div>

//             <div className="flex gap-3 mt-6">
//               <button
//                 onClick={() => {
//                   setShowUploadModal(false);
//                   setSelectedFile(null);
//                   if (fileInputRef.current) {
//                     fileInputRef.current.value = '';
//                   }
//                 }}
//                 disabled={loading}
//                 className="flex-1 px-4 py-3 bg-gray-200 hover:bg-gray-300 disabled:bg-gray-100 rounded-lg font-semibold transition-all disabled:cursor-not-allowed"
//               >
//                 Cancel
//               </button>
//               <button
//                 onClick={handleUpload}
//                 disabled={!selectedFile || loading}
//                 className="flex-1 px-4 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white rounded-lg font-semibold transition-all disabled:cursor-not-allowed"
//               >
//                 {loading ? 'Uploading...' : 'Upload'}
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* Custom styles */}
//       <style>{`
//         .custom-popup .leaflet-popup-content-wrapper {
//           border-radius: 12px;
//           box-shadow: 0 10px 40px rgba(0,0,0,0.2);
//           padding: 12px;
//         }
//         .custom-popup .leaflet-popup-tip {
//           display: none;
//         }
//         @keyframes pulse {
//           0%, 100% {
//             box-shadow: 0 4px 12px rgba(239,68,68,0.5);
//           }
//           50% {
//             box-shadow: 0 4px 20px rgba(239,68,68,0.8);
//           }
//         }
//       `}</style>
//     </div>
//   );
// }

import React, { useEffect, useRef, useState } from 'react';
import { Upload, Trash2, RefreshCw, MapPin, Navigation2, Filter, X, Target, ExternalLink } from 'lucide-react';
import toast from 'react-hot-toast';
import { 
  getAllRouteMaps, 
  getFilteredRouteMaps,
  getStates,
  getCitiesForState,
  bulkUploadRouteMaps, 
  deleteAllRouteMaps 
} from '../../services/apiroutemaps/apiroutemaps';

export default function RouteMapView() {
  const [locations, setLocations] = useState([]);
  const [filteredLocations, setFilteredLocations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [gettingLocation, setGettingLocation] = useState(false);
  
  // Filter states
  const [selectedState, setSelectedState] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [showFilters, setShowFilters] = useState(false);
  
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersRef = useRef([]);
  const currentLocationMarkerRef = useRef(null);
  const routeLayerRef = useRef(null);
  const fileInputRef = useRef(null);

  // Load Leaflet library
  useEffect(() => {
    if (window.L) {
      initMap();
      loadLocations();
      loadStates();
      return;
    }

    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css';
    document.head.appendChild(link);

    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js';
    script.async = true;
    script.onload = () => {
      console.log('Leaflet loaded successfully');
      initMap();
      loadLocations();
      loadStates();
    };
    script.onerror = () => {
      console.error('Failed to load Leaflet');
      toast.error('Failed to load map library');
    };
    document.body.appendChild(script);

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Load states from backend
  const loadStates = async () => {
    try {
      const result = await getStates();
      if (result.success && result.data) {
        setStates(result.data);
        console.log(`Loaded ${result.data.length} states from backend`);
      }
    } catch (error) {
      console.error('Error loading states:', error);
    }
  };

  // Load cities when state changes
  useEffect(() => {
    const loadCities = async () => {
      if (selectedState) {
        try {
          const result = await getCitiesForState(selectedState);
          if (result.success && result.data) {
            setCities(result.data);
            console.log(`Loaded ${result.data.length} cities for ${selectedState}`);
          }
        } catch (error) {
          console.error('Error loading cities:', error);
        }
      } else {
        setCities([]);
        setSelectedCity('');
      }
    };
    
    loadCities();
  }, [selectedState]);

  // Apply filters - fetch from backend
  useEffect(() => {
    const applyFilters = async () => {
      if (selectedState || selectedCity) {
        setLoading(true);
        try {
          const result = await getFilteredRouteMaps(selectedState, selectedCity);
          if (result.success && result.data) {
            console.log(`Backend filtered: ${result.data.length} locations`);
            setFilteredLocations(result.data);
            
            // If we have current location, optimize route
            if (currentLocation) {
              const optimized = optimizeRoute(currentLocation, result.data);
              displayMarkers(optimized);
            } else {
              displayMarkers(result.data);
            }
          }
        } catch (error) {
          console.error('Error applying filters:', error);
          toast.error('Error filtering locations');
        }
        setLoading(false);
      } else {
        // No filters - show all locations
        setFilteredLocations(locations);
        displayMarkers(locations);
      }
    };
    
    applyFilters();
  }, [selectedState, selectedCity, currentLocation]);

  const initMap = () => {
    if (!window.L || mapInstanceRef.current || !mapRef.current) return;

    try {
      const map = window.L.map(mapRef.current, {
        center: [20.5937, 78.9629],
        zoom: 5,
        zoomControl: true
      });

      window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 18
      }).addTo(map);

      mapInstanceRef.current = map;
      console.log('Map initialized successfully');
    } catch (error) {
      console.error('Error initializing map:', error);
      toast.error('Error initializing map');
    }
  };

  const loadLocations = async () => {
    setLoading(true);
    try {
      const result = await getAllRouteMaps();
      if (result.success && result.data) {
        console.log(`Loaded ${result.data.length} locations from backend`);
        setLocations(result.data);
        setFilteredLocations(result.data);
        displayMarkers(result.data);
      }
    } catch (error) {
      console.error('Error loading locations:', error);
      toast.error('Error loading locations');
    }
    setLoading(false);
  };

  // Get current location
  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser');
      return;
    }

    setGettingLocation(true);
    toast.loading('Getting your location...', { id: 'location' });

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setCurrentLocation({ lat: latitude, lng: longitude });
        
        // Add marker for current location
        if (mapInstanceRef.current && window.L) {
          if (currentLocationMarkerRef.current) {
            mapInstanceRef.current.removeLayer(currentLocationMarkerRef.current);
          }

          const currentIcon = window.L.divIcon({
            className: 'current-location-marker',
            html: `<div style="background: #ef4444; width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; border: 4px solid white; box-shadow: 0 4px 12px rgba(239,68,68,0.5); animation: pulse 2s infinite;">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
                <circle cx="12" cy="12" r="3"/>
                <path d="M12 2L12 6M12 18L12 22M2 12L6 12M18 12L22 12"/>
              </svg>
            </div>`,
            iconSize: [40, 40],
            iconAnchor: [20, 20]
          });

          const marker = window.L.marker([latitude, longitude], { icon: currentIcon })
            .addTo(mapInstanceRef.current);
          
          marker.bindPopup(`
            <div style="font-family: system-ui, -apple-system, sans-serif; text-align: center;">
              <div style="font-weight: 700; font-size: 15px; margin-bottom: 8px; color: #1f2937;">📍 Your Current Location</div>
              <div style="font-size: 13px; color: #6b7280;">Lat: ${latitude.toFixed(6)}</div>
              <div style="font-size: 13px; color: #6b7280;">Lng: ${longitude.toFixed(6)}</div>
            </div>
          `);

          currentLocationMarkerRef.current = marker;
          
          // Center map on current location
          mapInstanceRef.current.setView([latitude, longitude], 12);
          
          // If filters are applied, optimize route
          if (selectedState || selectedCity) {
            const optimized = optimizeRoute({ lat: latitude, lng: longitude }, filteredLocations);
            displayMarkers(optimized);
          }
        }

        toast.success('Location found! Apply filters to see optimized route.', { id: 'location' });
        setGettingLocation(false);
      },
      (error) => {
        console.error('Error getting location:', error);
        toast.error('Could not get your location. Please enable location services.', { id: 'location' });
        setGettingLocation(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  // Calculate distance between two points (Haversine formula)
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  // Optimize route using nearest neighbor algorithm
  const optimizeRoute = (start, locationsToVisit) => {
    if (!start || locationsToVisit.length === 0) return locationsToVisit;

    const optimized = [];
    const remaining = [...locationsToVisit];
    let currentPos = start;

    while (remaining.length > 0) {
      let nearest = null;
      let nearestDistance = Infinity;
      let nearestIndex = -1;

      remaining.forEach((location, index) => {
        const [lng, lat] = location.Location.coordinates;
        if (lat === 0 && lng === 0) return;
        
        const distance = calculateDistance(currentPos.lat, currentPos.lng, lat, lng);
        
        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearest = location;
          nearestIndex = index;
        }
      });

      if (nearest) {
        optimized.push({
          ...nearest,
          distanceFromPrevious: nearestDistance
        });
        const [lng, lat] = nearest.Location.coordinates;
        currentPos = { lat, lng };
        remaining.splice(nearestIndex, 1);
      } else {
        break;
      }
    }

    console.log(`Route optimized: ${optimized.length} locations in order`);
    return optimized;
  };

  // Open all filtered locations in Google Maps
  const openInGoogleMaps = () => {
    if (filteredLocations.length === 0) {
      toast.error('No locations to navigate to');
      return;
    }

    // Build Google Maps URL with multiple waypoints
    let url = 'https://www.google.com/maps/dir/?api=1';
    
    // Add origin (current location or first location)
    if (currentLocation) {
      url += `&origin=${currentLocation.lat},${currentLocation.lng}`;
    } else {
      const [lng, lat] = filteredLocations[0].Location.coordinates;
      url += `&origin=${lat},${lng}`;
    }
    
    // Add destination (last location)
    const lastLocation = filteredLocations[filteredLocations.length - 1];
    const [lastLng, lastLat] = lastLocation.Location.coordinates;
    url += `&destination=${lastLat},${lastLng}`;
    
    // Add waypoints (middle locations, max 9 for Google Maps free tier)
    if (filteredLocations.length > 2) {
      const waypoints = [];
      const middleLocations = currentLocation 
        ? filteredLocations.slice(0, Math.min(9, filteredLocations.length - 1))
        : filteredLocations.slice(1, Math.min(10, filteredLocations.length - 1));
      
      middleLocations.forEach(loc => {
        const [lng, lat] = loc.Location.coordinates;
        if (lat !== 0 && lng !== 0) {
          waypoints.push(`${lat},${lng}`);
        }
      });
      
      if (waypoints.length > 0) {
        url += `&waypoints=${waypoints.join('|')}`;
      }
    }
    
    url += '&travelmode=driving';
    
    console.log('Opening Google Maps with route:', url);
    window.open(url, '_blank');
    toast.success(`Opening route with ${filteredLocations.length} locations in Google Maps`);
  };

  const displayMarkers = (data) => {
    if (!mapInstanceRef.current || !window.L) {
      console.warn('Map not ready for markers');
      return;
    }

    // Clear existing markers
    markersRef.current.forEach(marker => {
      try {
        mapInstanceRef.current.removeLayer(marker);
      } catch (e) {
        console.error('Error removing marker:', e);
      }
    });
    markersRef.current = [];

    // Clear existing route
    if (routeLayerRef.current) {
      mapInstanceRef.current.removeLayer(routeLayerRef.current);
      routeLayerRef.current = null;
    }

    if (data.length === 0) {
      console.log('No locations to display');
      return;
    }

    const bounds = [];
    let displayedCount = 0;
    const routeCoordinates = [];

    // Add current location to route if available
    if (currentLocation) {
      routeCoordinates.push([currentLocation.lat, currentLocation.lng]);
      bounds.push([currentLocation.lat, currentLocation.lng]);
    }

    data.forEach((location, index) => {
      try {
        const [lng, lat] = location.Location.coordinates;
        
        const latNum = parseFloat(lat);
        const lngNum = parseFloat(lng);
        
        if (!lat || !lng || isNaN(latNum) || isNaN(lngNum) || latNum === 0 || lngNum === 0) {
          console.warn(`Skipping ${location.Business_Name}: Invalid coordinates [${lng}, ${lat}]`);
          return;
        }

        if (latNum < -90 || latNum > 90 || lngNum < -180 || lngNum > 180) {
          console.warn(`Skipping ${location.Business_Name}: Coordinates out of range [${lng}, ${lat}]`);
          return;
        }

        const markerColor = currentLocation ? '#10b981' : '#667eea';
        
        const customIcon = window.L.divIcon({
          className: 'custom-marker',
          html: `<div style="background: ${markerColor}; width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; border: 3px solid white; box-shadow: 0 3px 10px rgba(0,0,0,0.3); font-size: 13px;">${index + 1}</div>`,
          iconSize: [36, 36],
          iconAnchor: [18, 18],
          popupAnchor: [0, -18]
        });

        const marker = window.L.marker([latNum, lngNum], { icon: customIcon }).addTo(mapInstanceRef.current);

        const address = location.Address || location.Current_Address_Line || 'N/A';
        const city = location.City || location.Current_Address_Locality || '';
        const state = location.State || location.Current_Address_State || '';
        
        const distanceInfo = location.distanceFromPrevious 
          ? `<div style="background: #10b981; color: white; padding: 6px 10px; border-radius: 6px; font-size: 12px; font-weight: 600; margin-bottom: 8px;">
              📍 ${location.distanceFromPrevious.toFixed(2)} km from previous
            </div>`
          : '';
        
        const popupContent = `
          <div style="min-width: 240px; font-family: system-ui, -apple-system, sans-serif;">
            <div style="background: ${markerColor}; color: white; padding: 8px 12px; margin: -12px -12px 12px -12px; border-radius: 8px 8px 0 0; font-weight: 700; font-size: 14px;">
              Stop #${index + 1}
            </div>
            ${distanceInfo}
            <div style="font-weight: 700; font-size: 15px; margin-bottom: 10px; color: #1f2937;">${location.Business_Name}</div>
            <div style="font-size: 13px; margin: 6px 0; color: #6b7280; display: flex; align-items: start; gap: 6px;">
              <span>📍</span>
              <span>${address}</span>
            </div>
            <div style="font-size: 13px; margin: 6px 0; color: #6b7280;">
              <span>🏙️</span> ${city}${state ? ', ' + state : ''}
            </div>
            <div style="font-size: 13px; margin: 6px 0; color: #6b7280;">
              <span>📞</span> ${location.Primary_Mobile || 'N/A'}
            </div>
            <button 
              onclick="window.open('https://www.google.com/maps/dir/?api=1&destination=${latNum},${lngNum}', '_blank')"
              style="background: ${markerColor}; color: white; padding: 10px 16px; border: none; border-radius: 8px; font-size: 13px; font-weight: 600; cursor: pointer; margin-top: 12px; width: 100%; display: flex; align-items: center; justify-content: center; gap: 6px; transition: all 0.2s;"
              onmouseover="this.style.opacity='0.9'"
              onmouseout="this.style.opacity='1'"
            >
              <span>🧭</span> Navigate Here
            </button>
          </div>
        `;

        marker.bindPopup(popupContent, {
          maxWidth: 300,
          className: 'custom-popup'
        });

        markersRef.current.push(marker);
        bounds.push([latNum, lngNum]);
        routeCoordinates.push([latNum, lngNum]);
        displayedCount++;

      } catch (error) {
        console.error(`Error adding marker for ${location.Business_Name}:`, error);
      }
    });

    // Draw route line if there are multiple points
    if (routeCoordinates.length > 1 && currentLocation) {
      routeLayerRef.current = window.L.polyline(routeCoordinates, {
        color: '#10b981',
        weight: 3,
        opacity: 0.7,
        dashArray: '10, 10',
        lineJoin: 'round'
      }).addTo(mapInstanceRef.current);
    }

    console.log(`Displayed ${displayedCount} markers out of ${data.length} locations`);

    if (bounds.length > 0) {
      try {
        mapInstanceRef.current.fitBounds(bounds, { padding: [50, 50] });
      } catch (error) {
        console.error('Error fitting bounds:', error);
      }
    }
  };

  const clearFilters = () => {
    setSelectedState('');
    setSelectedCity('');
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      const validTypes = [
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'application/vnd.ms-excel'
      ];

      if (!validTypes.includes(file.type)) {
        toast.error('Please upload a valid Excel file (.xlsx or .xls)');
        return;
      }

      if (file.size > 10 * 1024 * 1024) {
        toast.error('File size must be less than 10MB');
        return;
      }

      setSelectedFile(file);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      toast.error('Please select a file first');
      return;
    }

    setLoading(true);
    const uploadToast = toast.loading('Uploading and geocoding addresses...');
    
    try {
      const result = await bulkUploadRouteMaps(selectedFile);

      if (result.success) {
        toast.success(
          `✓ Uploaded ${result.insertedCount} locations! ${result.geocodedCount} geocoded successfully.`,
          { id: uploadToast, duration: 5000 }
        );
        setShowUploadModal(false);
        setSelectedFile(null);
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
        loadLocations();
        loadStates();
      } else {
        toast.error(result.message || 'Upload failed', { id: uploadToast });
      }
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Error uploading file', { id: uploadToast });
    }
    setLoading(false);
  };

  const handleDeleteAll = async () => {
    if (!window.confirm('⚠️ Are you sure you want to delete ALL locations? This cannot be undone.')) return;

    setLoading(true);
    try {
      const result = await deleteAllRouteMaps();
      if (result.success) {
        toast.success('All locations deleted');
        setLocations([]);
        setFilteredLocations([]);
        displayMarkers([]);
        loadStates();
      }
    } catch (error) {
      console.error('Delete error:', error);
      toast.error('Error deleting locations');
    }
    setLoading(false);
  };

  const downloadTemplate = () => {
    const headers = ['Business Name', 'Primary Mobile', 'State', 'City', 'Address'];
    const sampleRow = ['ABC Traders', '9876543210', 'Tamil Nadu', 'Chennai', '123 Main Street, Anna Nagar'];
    const csvContent = headers.join(',') + '\n' + sampleRow.join(',');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'route_maps_template.csv';
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success('Template downloaded');
  };

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white p-5 shadow-xl">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <MapPin className="w-7 h-7" />
          Route Maps Navigator
        </h1>
        <p className="text-sm opacity-95 mt-1">Plan your route with optimized customer visits</p>
      </div>

      {/* Controls */}
      <div className="bg-white border-b shadow-sm p-4 space-y-3">
        {/* Primary Controls */}
        <div className="flex gap-3 items-center flex-wrap">
          <button
            onClick={() => setShowUploadModal(true)}
            disabled={loading}
            className="bg-green-500 hover:bg-green-600 disabled:bg-gray-400 text-white px-5 py-2.5 rounded-lg font-semibold flex items-center gap-2 transition-all hover:shadow-lg disabled:cursor-not-allowed"
          >
            <Upload className="w-4 h-4" />
            Upload Excel
          </button>

          <button
            onClick={loadLocations}
            disabled={loading}
            className="bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white px-5 py-2.5 rounded-lg font-semibold flex items-center gap-2 transition-all hover:shadow-lg disabled:cursor-not-allowed"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>

          <button
            onClick={getCurrentLocation}
            disabled={gettingLocation}
            className="bg-red-500 hover:bg-red-600 disabled:bg-gray-400 text-white px-5 py-2.5 rounded-lg font-semibold flex items-center gap-2 transition-all hover:shadow-lg disabled:cursor-not-allowed"
          >
            <Target className={`w-4 h-4 ${gettingLocation ? 'animate-pulse' : ''}`} />
            {currentLocation ? 'Update Location' : 'Get My Location'}
          </button>

          <button
            onClick={() => setShowFilters(!showFilters)}
            className="bg-purple-500 hover:bg-purple-600 text-white px-5 py-2.5 rounded-lg font-semibold flex items-center gap-2 transition-all hover:shadow-lg"
          >
            <Filter className="w-4 h-4" />
            Filters {(selectedState || selectedCity) && '✓'}
          </button>

          {filteredLocations.length > 0 && (selectedState || selectedCity) && (
            <button
              onClick={openInGoogleMaps}
              className="bg-orange-500 hover:bg-orange-600 text-white px-5 py-2.5 rounded-lg font-semibold flex items-center gap-2 transition-all hover:shadow-lg"
            >
              <ExternalLink className="w-4 h-4" />
              View Route in Google Maps
            </button>
          )}

          <button
            onClick={handleDeleteAll}
            disabled={loading || locations.length === 0}
            className="bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white px-5 py-2.5 rounded-lg font-semibold flex items-center gap-2 transition-all hover:shadow-lg disabled:cursor-not-allowed"
          >
            <Trash2 className="w-4 h-4" />
            Clear All
          </button>

          <div className="ml-auto flex items-center gap-3 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 px-4 py-2 rounded-lg">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
              <span className="font-semibold text-gray-700">
                {filteredLocations.length}/{locations.length} Locations
              </span>
            </div>
          </div>
        </div>

        {/* Filter Panel */}
        {showFilters && (
          <div className="bg-gradient-to-r from-purple-50 to-indigo-50 border border-purple-200 rounded-lg p-4">
            <div className="flex items-center gap-4 flex-wrap">
              <div className="flex-1 min-w-[200px]">
                <label className="block text-sm font-semibold text-gray-700 mb-2">State</label>
                <select
                  value={selectedState}
                  onChange={(e) => setSelectedState(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  <option value="">All States</option>
                  {states.map(state => (
                    <option key={state} value={state}>{state}</option>
                  ))}
                </select>
              </div>

              <div className="flex-1 min-w-[200px]">
                <label className="block text-sm font-semibold text-gray-700 mb-2">City</label>
                <select
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  disabled={!selectedState}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent disabled:bg-gray-100"
                >
                  <option value="">All Cities</option>
                  {cities.map(city => (
                    <option key={city} value={city}>{city}</option>
                  ))}
                </select>
              </div>

              {(selectedState || selectedCity) && (
                <button
                  onClick={clearFilters}
                  className="bg-white hover:bg-gray-100 text-gray-700 px-4 py-2 rounded-lg font-semibold flex items-center gap-2 border border-gray-300 transition-all mt-6"
                >
                  <X className="w-4 h-4" />
                  Clear
                </button>
              )}
            </div>

            {currentLocation && (selectedState || selectedCity) && filteredLocations.length > 0 && (
              <div className="mt-4 bg-green-100 border border-green-300 rounded-lg p-3">
                <div className="flex items-center gap-2 text-green-800 font-semibold">
                  <Navigation2 className="w-5 h-5" />
                  <span>Route optimized from your current location!</span>
                </div>
                <p className="text-sm text-green-700 mt-1">
                  Click "View Route in Google Maps" to navigate all {filteredLocations.length} locations in order.
                </p>
              </div>
            )}

            {!currentLocation && (selectedState || selectedCity) && filteredLocations.length > 0 && (
              <div className="mt-4 bg-blue-100 border border-blue-300 rounded-lg p-3">
                <div className="flex items-center gap-2 text-blue-800 font-semibold">
                  <ExternalLink className="w-5 h-5" />
                  <span>Ready to navigate {filteredLocations.length} locations!</span>
                </div>
                <p className="text-sm text-blue-700 mt-1">
                  Click "View Route in Google Maps" to open the complete route, or "Get My Location" for optimized ordering.
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Map Container */}
      <div className="flex-1 relative bg-gray-100">
        <div ref={mapRef} className="absolute inset-0" style={{ zIndex: 1 }} />
        
        {loading && (
          <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-10">
            <div className="bg-white rounded-xl p-6 shadow-2xl">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-indigo-200 border-t-indigo-600 mx-auto mb-4"></div>
              <div className="text-center font-semibold text-gray-700">Loading...</div>
            </div>
          </div>
        )}

        {!loading && filteredLocations.length === 0 && locations.length > 0 && (
          <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
            <div className="bg-white rounded-xl p-8 shadow-xl text-center max-w-md">
              <div className="text-6xl mb-4">🔍</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">No Matching Locations</h3>
              <p className="text-gray-600 mb-4">Try adjusting your filters to see results</p>
              <button
                onClick={clearFilters}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg font-semibold pointer-events-auto"
              >
                Clear Filters
              </button>
            </div>
          </div>
        )}

        {!loading && locations.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
            <div className="bg-white rounded-xl p-8 shadow-xl text-center max-w-md">
              <div className="text-6xl mb-4">📍</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">No Locations Yet</h3>
              <p className="text-gray-600 mb-4">Upload your Excel file to see locations on the map</p>
              <button
                onClick={() => setShowUploadModal(true)}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg font-semibold pointer-events-auto"
              >
                Upload Excel File
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl">
            <h2 className="text-2xl font-bold mb-4 text-gray-900">Upload Location Data</h2>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4 text-sm">
              <div className="font-semibold text-blue-900 mb-2">ℹ️ Template & Requirements</div>
              <div className="text-blue-800 mb-2">
                <span className="underline cursor-pointer font-semibold" onClick={downloadTemplate}>
                  Download template here
                </span>
              </div>
              <div className="text-blue-700 text-xs space-y-1">
                <div>• Required: Business Name, Primary Mobile, State, City, Address</div>
                <div>• Addresses will be auto-geocoded (takes ~2 sec per location)</div>
              </div>
            </div>

            <div className="border-2 border-dashed border-gray-300 rounded-xl p-10 text-center cursor-pointer hover:border-indigo-500 hover:bg-indigo-50 transition-all"
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls"
                onChange={handleFileSelect}
                className="hidden"
              />

              {selectedFile ? (
                <div>
                  <div className="text-5xl mb-3">✓</div>
                  <div className="font-bold text-gray-900">{selectedFile.name}</div>
                  <div className="text-sm text-green-600 mt-2 font-semibold">Ready to upload</div>
                  <div className="text-xs text-gray-500 mt-1">
                    {(selectedFile.size / 1024).toFixed(2)} KB
                  </div>
                </div>
              ) : (
                <div>
                  <div className="text-5xl mb-3">📁</div>
                  <div className="font-bold text-gray-900 mb-1">Click to upload</div>
                  <div className="text-sm text-gray-500">or drag and drop</div>
                  <div className="text-xs text-gray-400 mt-2">Excel files only (.xlsx, .xls) • Max 10MB</div>
                </div>
              )}
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => {
                  setShowUploadModal(false);
                  setSelectedFile(null);
                  if (fileInputRef.current) {
                    fileInputRef.current.value = '';
                  }
                }}
                disabled={loading}
                className="flex-1 px-4 py-3 bg-gray-200 hover:bg-gray-300 disabled:bg-gray-100 rounded-lg font-semibold transition-all disabled:cursor-not-allowed"
              >
                Cancel
              </button>
              <button
                onClick={handleUpload}
                disabled={!selectedFile || loading}
                className="flex-1 px-4 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white rounded-lg font-semibold transition-all disabled:cursor-not-allowed"
              >
                {loading ? 'Uploading...' : 'Upload'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Custom styles */}
      <style>{`
        .custom-popup .leaflet-popup-content-wrapper {
          border-radius: 12px;
          box-shadow: 0 10px 40px rgba(0,0,0,0.2);
          padding: 12px;
        }
        .custom-popup .leaflet-popup-tip {
          display: none;
        }
        @keyframes pulse {
          0%, 100% {
            box-shadow: 0 4px 12px rgba(239,68,68,0.5);
          }
          50% {
            box-shadow: 0 4px 20px rgba(239,68,68,0.8);
          }
        }
      `}</style>
    </div>
  );
}