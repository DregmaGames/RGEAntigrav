import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Download, FileDown, Search, Filter, X, Eye, Pencil, Trash2, CheckCircle2, Clock, AlertTriangle, Save, XCircle } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

// Define the DJC Record interface with all fields
interface DjcRecord {
  id: string;
  created_at: string;
  djc_id: string;
  business_name: string;
  cuit_number: string;
  trade_name: string;
  legal_address: string;
  plant_address: string;
  phone_number: string;
  email: string;
  rep_name: string;
  rep_address: string;
  rep_cuit: string;
  product_info: string;
  product_code: string;
  manufacturer: string;
  product_id: string;
  regulations: string;
  standards: string;
  assessment_reference: string | null;
  intervening_oec: string | null;
  declaration_link: string | null;
  // Status would usually come from the database, but for this example we'll simulate it
  status?: 'completed' | 'pending' | 'rejected';
}

// Interface for errors on form fields
interface FormErrors {
  [key: string]: string | undefined;
}

export default function DjcClientesView() {
  // State for records and filtered records
  const [records, setRecords] = useState<DjcRecord[]>([]);
  const [filteredRecords, setFilteredRecords] = useState<DjcRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Filter states
  const [clientFilter, setClientFilter] = useState('');
  const [productFilter, setProductFilter] = useState('');
  const [businessFilter, setBusinessFilter] = useState('');
  
  // Lists for dropdowns
  const [clients, setClients] = useState<string[]>([]);
  const [products, setProducts] = useState<string[]>([]);
  const [businesses, setBusinesses] = useState<string[]>([]);
  
  // UI states
  const [clientDropdownOpen, setClientDropdownOpen] = useState(false);
  const [productDropdownOpen, setProductDropdownOpen] = useState(false);
  const [businessDropdownOpen, setBusinessDropdownOpen] = useState(false);
  const [clientSearch, setClientSearch] = useState('');
  const [businessSearch, setBusinessSearch] = useState('');

  // Modal states for View/Edit/Delete
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<DjcRecord | null>(null);
  const [editedRecord, setEditedRecord] = useState<DjcRecord | null>(null);
  const [formErrors, setFormErrors] = useState<FormErrors>({});
  
  // Notification states
  const [notification, setNotification] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // Fetch records from Supabase
  const fetchRecords = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('djc_records')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      
      // Simulate status for demonstration purposes
      const recordsWithStatus = data.map(record => ({
        ...record,
        status: simulateStatus()
      }));
      
      setRecords(recordsWithStatus);
      setFilteredRecords(recordsWithStatus);
      
      // Extract unique values for filters
      const uniqueClients = [...new Set(recordsWithStatus.map(r => r.trade_name))];
      const uniqueProducts = [...new Set(recordsWithStatus.map(r => r.product_info))];
      const uniqueBusinesses = [...new Set(recordsWithStatus.map(r => r.business_name))];
      
      setClients(uniqueClients);
      setProducts(uniqueProducts);
      setBusinesses(uniqueBusinesses);
    } catch (err) {
      console.error('Error fetching records:', err);
      setError('Error al cargar los registros. Por favor, intenta nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  // Initial fetch
  useEffect(() => {
    fetchRecords();
  }, []);
  
  // Simulate status for demonstration
  const simulateStatus = (): 'completed' | 'pending' | 'rejected' => {
    const statuses: ('completed' | 'pending' | 'rejected')[] = ['completed', 'pending', 'rejected'];
    const weights = [0.7, 0.2, 0.1]; // 70% completed, 20% pending, 10% rejected
    
    const random = Math.random();
    let sum = 0;
    for (let i = 0; i < weights.length; i++) {
      sum += weights[i];
      if (random < sum) return statuses[i];
    }
    
    return 'completed';
  };
  
  // Apply filters
  useEffect(() => {
    let filtered = [...records];
    
    if (clientFilter) {
      filtered = filtered.filter(record => 
        record.trade_name.toLowerCase() === clientFilter.toLowerCase()
      );
    }
    
    if (productFilter) {
      filtered = filtered.filter(record => 
        record.product_info.toLowerCase().includes(productFilter.toLowerCase())
      );
    }
    
    if (businessFilter) {
      filtered = filtered.filter(record => 
        record.business_name.toLowerCase() === businessFilter.toLowerCase()
      );
    }
    
    setFilteredRecords(filtered);
  }, [clientFilter, productFilter, businessFilter, records]);
  
  // Reset all filters
  const resetFilters = () => {
    setClientFilter('');
    setProductFilter('');
    setBusinessFilter('');
    setClientSearch('');
    setBusinessSearch('');
  };
  
  // Handle exporting to Excel (simulated)
  const exportToExcel = () => {
    showNotification('success', 'Los datos se han exportado a Excel correctamente.');
  };
  
  // Handle exporting to PDF (simulated)
  const exportToPdf = () => {
    showNotification('success', 'Los datos se han exportado a PDF correctamente.');
  };
  
  // Validate form fields for edit form
  const validateForm = (record: DjcRecord): boolean => {
    const errors: FormErrors = {};
    let isValid = true;
    
    // Required fields validation
    const requiredFields: { [key: string]: string } = {
      djc_id: 'Número de Identificación DJC',
      business_name: 'Razón Social',
      cuit_number: 'C.U.I.T. N°',
      trade_name: 'Nombre Comercial',
      legal_address: 'Domicilio Legal',
      plant_address: 'Dirección de Planta',
      phone_number: 'Teléfono',
      email: 'Correo Electrónico',
      rep_name: 'Representante',
      rep_address: 'Domicilio del Representante',
      rep_cuit: 'C.U.I.T. del Representante',
      product_info: 'Información del Producto',
      product_code: 'Código del Producto',
      manufacturer: 'Fabricante',
      product_id: 'Identificación del Producto',
      regulations: 'Regulaciones',
      standards: 'Normas'
    };
    
    for (const [field, label] of Object.entries(requiredFields)) {
      if (!record[field as keyof DjcRecord]) {
        errors[field] = `El campo ${label} es requerido`;
        isValid = false;
      }
    }
    
    // Email validation
    if (record.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(record.email)) {
      errors.email = 'El formato del correo electrónico no es válido';
      isValid = false;
    }
    
    // CUIT validation
    const cuitRegex = /^\d{2}-\d{8}-\d$/;
    if (record.cuit_number && !cuitRegex.test(record.cuit_number)) {
      errors.cuit_number = 'El formato del CUIT debe ser XX-XXXXXXXX-X';
      isValid = false;
    }
    
    if (record.rep_cuit && !cuitRegex.test(record.rep_cuit)) {
      errors.rep_cuit = 'El formato del CUIT debe ser XX-XXXXXXXX-X';
      isValid = false;
    }
    
    setFormErrors(errors);
    return isValid;
  };
  
  // Handle opening the view modal
  const handleView = (record: DjcRecord) => {
    setSelectedRecord(record);
    setViewModalOpen(true);
  };
  
  // Handle opening the edit modal
  const handleEdit = (record: DjcRecord) => {
    setSelectedRecord(record);
    setEditedRecord({...record});
    setFormErrors({});
    setEditModalOpen(true);
  };
  
  // Handle opening the delete modal
  const handleDelete = (record: DjcRecord) => {
    setSelectedRecord(record);
    setDeleteModalOpen(true);
  };
  
  // Handle input change in edit form
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    
    if (editedRecord) {
      setEditedRecord({
        ...editedRecord,
        [name]: value
      });
      
      // Clear error when user starts typing
      if (formErrors[name]) {
        setFormErrors({
          ...formErrors,
          [name]: undefined
        });
      }
    }
  };
  
  // Handle formatting CUIT number
  const formatCUIT = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    
    if (!editedRecord) return;
    
    // Remove all non-digit characters
    const digits = value.replace(/\D/g, '');
    
    if (digits.length <= 2) {
      setEditedRecord({
        ...editedRecord,
        [name]: digits
      });
    } else if (digits.length <= 10) {
      setEditedRecord({
        ...editedRecord,
        [name]: `${digits.slice(0, 2)}-${digits.slice(2)}`
      });
    } else {
      setEditedRecord({
        ...editedRecord,
        [name]: `${digits.slice(0, 2)}-${digits.slice(2, 10)}-${digits.slice(10, 11)}`
      });
    }
    
    // Clear error when user starts typing
    if (formErrors[name]) {
      setFormErrors({
        ...formErrors,
        [name]: undefined
      });
    }
  };
  
  // Handle save changes in edit form
  const handleSaveChanges = async () => {
    if (!editedRecord) return;
    
    // Validate form before saving
    if (!validateForm(editedRecord)) {
      showNotification('error', 'Por favor, completa todos los campos requeridos correctamente.');
      return;
    }
    
    try {
      const { error } = await supabase
        .from('djc_records')
        .update({
          djc_id: editedRecord.djc_id,
          business_name: editedRecord.business_name,
          cuit_number: editedRecord.cuit_number,
          trade_name: editedRecord.trade_name,
          legal_address: editedRecord.legal_address,
          plant_address: editedRecord.plant_address,
          phone_number: editedRecord.phone_number,
          email: editedRecord.email,
          rep_name: editedRecord.rep_name,
          rep_address: editedRecord.rep_address,
          rep_cuit: editedRecord.rep_cuit,
          product_info: editedRecord.product_info,
          product_code: editedRecord.product_code,
          manufacturer: editedRecord.manufacturer,
          product_id: editedRecord.product_id,
          regulations: editedRecord.regulations,
          standards: editedRecord.standards,
          assessment_reference: editedRecord.assessment_reference,
          intervening_oec: editedRecord.intervening_oec,
          declaration_link: editedRecord.declaration_link
        })
        .eq('id', editedRecord.id);
      
      if (error) throw error;
      
      // Update local records
      const updatedRecords = records.map(record => 
        record.id === editedRecord.id ? { ...editedRecord, status: record.status } : record
      );
      
      setRecords(updatedRecords);
      setEditModalOpen(false);
      showNotification('success', 'Cambios guardados exitosamente.');
      
      // Refresh records after edit
      fetchRecords();
      
    } catch (err) {
      console.error('Error updating record:', err);
      showNotification('error', 'Error al guardar los cambios. Intente nuevamente.');
    }
  };
  
  // Handle delete record
  const handleConfirmDelete = async () => {
    if (!selectedRecord) return;
    
    try {
      const { error } = await supabase
        .from('djc_records')
        .delete()
        .eq('id', selectedRecord.id);
      
      if (error) throw error;
      
      // Remove from local records
      const updatedRecords = records.filter(record => record.id !== selectedRecord.id);
      setRecords(updatedRecords);
      
      setDeleteModalOpen(false);
      showNotification('success', 'Registro eliminado exitosamente.');
    } catch (err) {
      console.error('Error deleting record:', err);
      showNotification('error', 'Error al eliminar el registro. Intente nuevamente.');
    }
  };
  
  // Show notification
  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    
    // Auto-hide notification after 3 seconds
    setTimeout(() => {
      setNotification(null);
    }, 3000);
  };
  
  // Render status badge
  const renderStatusBadge = (status: 'completed' | 'pending' | 'rejected') => {
    switch(status) {
      case 'completed':
        return (
          <span className="px-2 py-1 bg-green-900/30 text-green-300 rounded-full flex items-center text-xs">
            <CheckCircle2 size={12} className="mr-1" />
            Completada
          </span>
        );
      case 'pending':
        return (
          <span className="px-2 py-1 bg-yellow-900/30 text-yellow-300 rounded-full flex items-center text-xs">
            <Clock size={12} className="mr-1" />
            Pendiente
          </span>
        );
      case 'rejected':
        return (
          <span className="px-2 py-1 bg-red-900/30 text-red-300 rounded-full flex items-center text-xs">
            <AlertTriangle size={12} className="mr-1" />
            Rechazada
          </span>
        );
      default:
        return null;
    }
  };
  
  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return format(date, 'dd/MM/yyyy HH:mm', { locale: es });
  };
  
  // Filtered dropdown options
  const filteredClients = clientSearch 
    ? clients.filter(c => c.toLowerCase().includes(clientSearch.toLowerCase())) 
    : clients;
    
  const filteredBusinesses = businessSearch 
    ? businesses.filter(b => b.toLowerCase().includes(businessSearch.toLowerCase())) 
    : businesses;

  return (
    <div className="bg-black/50 border border-cyan-400/20 rounded-lg p-6">
      {/* Notification */}
      {notification && (
        <div 
          className={`fixed top-4 right-4 z-50 px-6 py-3 rounded-md shadow-lg flex items-center ${
            notification.type === 'success' ? 'bg-green-900/80 text-green-300 border border-green-500/50' : 'bg-red-900/80 text-red-300 border border-red-500/50'
          }`}
        >
          {notification.type === 'success' ? (
            <CheckCircle2 size={18} className="mr-2" />
          ) : (
            <AlertTriangle size={18} className="mr-2" />
          )}
          <span>{notification.message}</span>
        </div>
      )}
      
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
        <h1 className="text-2xl font-bold text-cyan-400 mb-4 md:mb-0">DJC CLIENTES</h1>
        
        <div className="flex items-center space-x-2">
          <button 
            onClick={exportToExcel} 
            className="px-3 py-1.5 bg-green-900/20 text-green-300 border border-green-500/30 rounded flex items-center text-sm hover:bg-green-900/30 transition-colors"
          >
            <FileDown size={16} className="mr-1" />
            Excel
          </button>
          <button 
            onClick={exportToPdf} 
            className="px-3 py-1.5 bg-red-900/20 text-red-300 border border-red-500/30 rounded flex items-center text-sm hover:bg-red-900/30 transition-colors"
          >
            <Download size={16} className="mr-1" />
            PDF
          </button>
        </div>
      </div>
      
      {/* Filters */}
      <div className="bg-black/60 border border-cyan-400/10 rounded-lg p-4 mb-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4">
          <h2 className="text-lg font-medium text-cyan-400 mb-3 md:mb-0 flex items-center">
            <Filter size={18} className="mr-2" />
            Filtros
          </h2>
          
          <button 
            onClick={resetFilters}
            className="text-sm text-gray-400 hover:text-cyan-300 flex items-center transition-colors"
          >
            <X size={14} className="mr-1" />
            Limpiar filtros
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Cliente Filter */}
          <div className="relative">
            <label className="block text-sm font-medium text-cyan-300 mb-1">
              Cliente
            </label>
            <div className="relative">
              <button
                type="button"
                onClick={() => setClientDropdownOpen(!clientDropdownOpen)}
                className={`w-full px-3 py-2 bg-black border ${clientFilter ? 'border-cyan-400' : 'border-cyan-400/30'} rounded-md text-cyan-100 text-left flex justify-between items-center`}
              >
                <span>{clientFilter || 'Seleccionar cliente'}</span>
                <span className="text-cyan-400">{clientDropdownOpen ? '▲' : '▼'}</span>
              </button>
              
              {clientDropdownOpen && (
                <div className="absolute z-10 mt-1 w-full bg-black border border-cyan-400/30 rounded-md shadow-lg max-h-60 overflow-y-auto">
                  <div className="p-2 border-b border-cyan-400/20">
                    <div className="relative">
                      <Search size={14} className="absolute left-2 top-2.5 text-cyan-400/50" />
                      <input
                        type="text"
                        value={clientSearch}
                        onChange={(e) => setClientSearch(e.target.value)}
                        placeholder="Buscar cliente..."
                        className="w-full pl-8 pr-3 py-1.5 bg-black border border-cyan-400/20 rounded-md text-cyan-100 text-sm focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                  </div>
                  <ul className="py-1">
                    {filteredClients.map((client, index) => (
                      <li key={index}>
                        <button
                          type="button"
                          onClick={() => {
                            setClientFilter(client);
                            setClientDropdownOpen(false);
                          }}
                          className={`w-full text-left px-3 py-2 text-sm hover:bg-cyan-900/20 ${clientFilter === client ? 'bg-cyan-900/30 text-cyan-300' : 'text-cyan-100'}`}
                        >
                          {client}
                        </button>
                      </li>
                    ))}
                    {filteredClients.length === 0 && (
                      <li className="px-3 py-2 text-sm text-gray-500">No se encontraron resultados</li>
                    )}
                  </ul>
                </div>
              )}
            </div>
          </div>
          
          {/* Producto Filter */}
          <div className="relative">
            <label className="block text-sm font-medium text-cyan-300 mb-1">
              Producto
            </label>
            <div className="relative">
              <button
                type="button"
                onClick={() => setProductDropdownOpen(!productDropdownOpen)}
                className={`w-full px-3 py-2 bg-black border ${productFilter ? 'border-cyan-400' : 'border-cyan-400/30'} rounded-md text-cyan-100 text-left flex justify-between items-center`}
              >
                <span>{productFilter || 'Seleccionar producto'}</span>
                <span className="text-cyan-400">{productDropdownOpen ? '▲' : '▼'}</span>
              </button>
              
              {productDropdownOpen && (
                <div className="absolute z-10 mt-1 w-full bg-black border border-cyan-400/30 rounded-md shadow-lg max-h-60 overflow-y-auto">
                  <ul className="py-1">
                    {products.map((product, index) => (
                      <li key={index}>
                        <button
                          type="button"
                          onClick={() => {
                            setProductFilter(product);
                            setProductDropdownOpen(false);
                          }}
                          className={`w-full text-left px-3 py-2 text-sm hover:bg-cyan-900/20 ${productFilter === product ? 'bg-cyan-900/30 text-cyan-300' : 'text-cyan-100'}`}
                        >
                          {product}
                        </button>
                      </li>
                    ))}
                    {products.length === 0 && (
                      <li className="px-3 py-2 text-sm text-gray-500">No hay productos disponibles</li>
                    )}
                  </ul>
                </div>
              )}
            </div>
          </div>
          
          {/* Razón Social Filter */}
          <div className="relative">
            <label className="block text-sm font-medium text-cyan-300 mb-1">
              Razón Social
            </label>
            <div className="relative">
              <button
                type="button"
                onClick={() => setBusinessDropdownOpen(!businessDropdownOpen)}
                className={`w-full px-3 py-2 bg-black border ${businessFilter ? 'border-cyan-400' : 'border-cyan-400/30'} rounded-md text-cyan-100 text-left flex justify-between items-center`}
              >
                <span>{businessFilter || 'Seleccionar razón social'}</span>
                <span className="text-cyan-400">{businessDropdownOpen ? '▲' : '▼'}</span>
              </button>
              
              {businessDropdownOpen && (
                <div className="absolute z-10 mt-1 w-full bg-black border border-cyan-400/30 rounded-md shadow-lg max-h-60 overflow-y-auto">
                  <div className="p-2 border-b border-cyan-400/20">
                    <div className="relative">
                      <Search size={14} className="absolute left-2 top-2.5 text-cyan-400/50" />
                      <input
                        type="text"
                        value={businessSearch}
                        onChange={(e) => setBusinessSearch(e.target.value)}
                        placeholder="Buscar razón social..."
                        className="w-full pl-8 pr-3 py-1.5 bg-black border border-cyan-400/20 rounded-md text-cyan-100 text-sm focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                  </div>
                  <ul className="py-1">
                    {filteredBusinesses.map((business, index) => (
                      <li key={index}>
                        <button
                          type="button"
                          onClick={() => {
                            setBusinessFilter(business);
                            setBusinessDropdownOpen(false);
                          }}
                          className={`w-full text-left px-3 py-2 text-sm hover:bg-cyan-900/20 ${businessFilter === business ? 'bg-cyan-900/30 text-cyan-300' : 'text-cyan-100'}`}
                        >
                          {business}
                        </button>
                      </li>
                    ))}
                    {filteredBusinesses.length === 0 && (
                      <li className="px-3 py-2 text-sm text-gray-500">No se encontraron resultados</li>
                    )}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      
      {/* Records Table */}
      <div className="overflow-x-auto">
        {loading ? (
          <div className="flex justify-center items-center h-40">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-cyan-400"></div>
          </div>
        ) : error ? (
          <div className="bg-red-900/30 border border-red-400 p-4 rounded-md">
            <p className="text-red-300">{error}</p>
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="bg-gray-900/30 border border-gray-700 p-6 rounded-md text-center">
            <p className="text-gray-400">No se encontraron registros que coincidan con los filtros aplicados.</p>
            <button 
              onClick={resetFilters}
              className="mt-3 px-4 py-2 bg-cyan-900/30 text-cyan-300 rounded-md hover:bg-cyan-900/50 transition-colors"
            >
              Limpiar filtros
            </button>
          </div>
        ) : (
          <table className="min-w-full divide-y divide-cyan-900/30">
            <thead className="bg-black/60">
              <tr>
                <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-cyan-300 uppercase tracking-wider">
                  Fecha de Registro
                </th>
                <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-cyan-300 uppercase tracking-wider">
                  Cliente
                </th>
                <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-cyan-300 uppercase tracking-wider">
                  Producto
                </th>
                <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-cyan-300 uppercase tracking-wider">
                  Razón Social
                </th>
                <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-cyan-300 uppercase tracking-wider">
                  Estado
                </th>
                <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-cyan-300 uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="bg-black/30 divide-y divide-cyan-900/20">
              {filteredRecords.map((record) => (
                <tr key={record.id} className="hover:bg-cyan-900/10 transition-colors">
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-300">
                    {formatDate(record.created_at)}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-300">
                    {record.trade_name}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-300">
                    <div className="truncate max-w-[200px]">
                      {record.product_info}
                    </div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-300">
                    {record.business_name}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm">
                    {renderStatusBadge(record.status || 'pending')}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-300">
                    <div className="flex space-x-2">
                      <button 
                        className="p-1 text-cyan-400 hover:text-cyan-300 hover:bg-cyan-900/20 rounded transition-colors"
                        title="Ver detalles"
                        onClick={() => handleView(record)}
                      >
                        <Eye size={16} />
                      </button>
                      <button 
                        className="p-1 text-yellow-400 hover:text-yellow-300 hover:bg-yellow-900/20 rounded transition-colors"
                        title="Editar"
                        onClick={() => handleEdit(record)}
                      >
                        <Pencil size={16} />
                      </button>
                      <button 
                        className="p-1 text-red-400 hover:text-red-300 hover:bg-red-900/20 rounded transition-colors"
                        title="Eliminar"
                        onClick={() => handleDelete(record)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      
      {/* View Modal */}
      {viewModalOpen && selectedRecord && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-black/80 border border-cyan-400/30 rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-cyan-400">
                Ver Detalles - {selectedRecord.trade_name}
              </h2>
              <button 
                onClick={() => setViewModalOpen(false)}
                className="text-gray-400 hover:text-cyan-300"
              >
                <X size={24} />
              </button>
            </div>
            
            <div className="space-y-6">
              {/* Identification Section */}
              <div className="border border-cyan-400/20 rounded-lg p-4">
                <h3 className="text-lg font-medium text-cyan-400 mb-4">Identificación</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-cyan-400 mb-1">Número de Identificación DJC</p>
                    <p className="text-gray-300">{selectedRecord.djc_id}</p>
                  </div>
                  <div>
                    <p className="text-sm text-cyan-400 mb-1">Razón Social</p>
                    <p className="text-gray-300">{selectedRecord.business_name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-cyan-400 mb-1">C.U.I.T. N°</p>
                    <p className="text-gray-300">{selectedRecord.cuit_number}</p>
                  </div>
                  <div>
                    <p className="text-sm text-cyan-400 mb-1">Nombre Comercial</p>
                    <p className="text-gray-300">{selectedRecord.trade_name}</p>
                  </div>
                  <div className="md:col-span-2">
                    <p className="text-sm text-cyan-400 mb-1">Domicilio Legal</p>
                    <p className="text-gray-300">{selectedRecord.legal_address}</p>
                  </div>
                  <div className="md:col-span-2">
                    <p className="text-sm text-cyan-400 mb-1">Dirección Planta/Depósito</p>
                    <p className="text-gray-300">{selectedRecord.plant_address}</p>
                  </div>
                  <div>
                    <p className="text-sm text-cyan-400 mb-1">Teléfono</p>
                    <p className="text-gray-300">{selectedRecord.phone_number}</p>
                  </div>
                  <div>
                    <p className="text-sm text-cyan-400 mb-1">Correo Electrónico</p>
                    <p className="text-gray-300">{selectedRecord.email}</p>
                  </div>
                </div>
              </div>
              
              {/* Representative Section */}
              <div className="border border-cyan-400/20 rounded-lg p-4">
                <h3 className="text-lg font-medium text-cyan-400 mb-4">Representante</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-cyan-400 mb-1">Nombre del Representante</p>
                    <p className="text-gray-300">{selectedRecord.rep_name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-cyan-400 mb-1">C.U.I.T. del Representante</p>
                    <p className="text-gray-300">{selectedRecord.rep_cuit}</p>
                  </div>
                  <div className="md:col-span-2">
                    <p className="text-sm text-cyan-400 mb-1">Domicilio del Representante</p>
                    <p className="text-gray-300">{selectedRecord.rep_address}</p>
                  </div>
                </div>
              </div>
              
              {/* Product Section */}
              <div className="border border-cyan-400/20 rounded-lg p-4">
                <h3 className="text-lg font-medium text-cyan-400 mb-4">Información del Producto</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <p className="text-sm text-cyan-400 mb-1">Descripción del Producto</p>
                    <p className="text-gray-300">{selectedRecord.product_info}</p>
                  </div>
                  <div>
                    <p className="text-sm text-cyan-400 mb-1">Código del Producto</p>
                    <p className="text-gray-300">{selectedRecord.product_code}</p>
                  </div>
                  <div>
                    <p className="text-sm text-cyan-400 mb-1">Fabricante</p>
                    <p className="text-gray-300">{selectedRecord.manufacturer}</p>
                  </div>
                  <div className="md:col-span-2">
                    <p className="text-sm text-cyan-400 mb-1">Identificación del Producto</p>
                    <p className="text-gray-300">{selectedRecord.product_id}</p>
                  </div>
                </div>
              </div>
              
              {/* Regulations Section */}
              <div className="border border-cyan-400/20 rounded-lg p-4">
                <h3 className="text-lg font-medium text-cyan-400 mb-4">Normas y Conformidad</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-cyan-400 mb-1">Regulaciones Aplicables</p>
                    <p className="text-gray-300">{selectedRecord.regulations}</p>
                  </div>
                  <div>
                    <p className="text-sm text-cyan-400 mb-1">Normas Técnicas</p>
                    <p className="text-gray-300">{selectedRecord.standards}</p>
                  </div>
                  {selectedRecord.assessment_reference && (
                    <div>
                      <p className="text-sm text-cyan-400 mb-1">Referencia de Evaluación</p>
                      <p className="text-gray-300">{selectedRecord.assessment_reference}</p>
                    </div>
                  )}
                  {selectedRecord.intervening_oec && (
                    <div>
                      <p className="text-sm text-cyan-400 mb-1">OEC Interviniente</p>
                      <p className="text-gray-300">{selectedRecord.intervening_oec}</p>
                    </div>
                  )}
                  {selectedRecord.declaration_link && (
                    <div className="md:col-span-2">
                      <p className="text-sm text-cyan-400 mb-1">Enlace a Declaración</p>
                      <a 
                        href={selectedRecord.declaration_link} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-cyan-400 hover:underline"
                      >
                        {selectedRecord.declaration_link}
                      </a>
                    </div>
                  )}
                </div>
              </div>
              
              {/* Additional Info */}
              <div className="border border-cyan-400/20 rounded-lg p-4">
                <h3 className="text-lg font-medium text-cyan-400 mb-4">Información Adicional</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-cyan-400 mb-1">Fecha de Creación</p>
                    <p className="text-gray-300">{formatDate(selectedRecord.created_at)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-cyan-400 mb-1">Estado</p>
                    <div>{renderStatusBadge(selectedRecord.status || 'pending')}</div>
                  </div>
                </div>
              </div>
              
              <div className="flex justify-end mt-6">
                <button 
                  onClick={() => setViewModalOpen(false)}
                  className="px-4 py-2 bg-cyan-800/50 text-cyan-100 rounded-md border border-cyan-400/30 hover:bg-cyan-700/50 transition-colors"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Edit Modal */}
      {editModalOpen && editedRecord && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-black/80 border border-cyan-400/30 rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-cyan-400">
                Editar Registro - {editedRecord.trade_name}
              </h2>
              <button 
                onClick={() => setEditModalOpen(false)}
                className="text-gray-400 hover:text-cyan-300"
              >
                <X size={24} />
              </button>
            </div>
            
            <div className="space-y-6">
              {/* Identification Section */}
              <div className="border border-cyan-400/20 rounded-lg p-4">
                <h3 className="text-lg font-medium text-cyan-400 mb-4">Identificación</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-cyan-300 mb-1">
                      Número de Identificación DJC*
                    </label>
                    <input
                      type="text"
                      name="djc_id"
                      value={editedRecord.djc_id}
                      onChange={handleInputChange}
                      className={`w-full px-3 py-2 bg-black border ${formErrors.djc_id ? 'border-red-500' : 'border-cyan-400/30'} rounded-md text-cyan-100 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent`}
                    />
                    {formErrors.djc_id && (
                      <p className="mt-1 text-sm text-red-400">{formErrors.djc_id}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-cyan-300 mb-1">
                      Razón Social*
                    </label>
                    <input
                      type="text"
                      name="business_name"
                      value={editedRecord.business_name}
                      onChange={handleInputChange}
                      className={`w-full px-3 py-2 bg-black border ${formErrors.business_name ? 'border-red-500' : 'border-cyan-400/30'} rounded-md text-cyan-100 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent`}
                    />
                    {formErrors.business_name && (
                      <p className="mt-1 text-sm text-red-400">{formErrors.business_name}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-cyan-300 mb-1">
                      C.U.I.T. N°*
                    </label>
                    <input
                      type="text"
                      name="cuit_number"
                      value={editedRecord.cuit_number}
                      onChange={formatCUIT}
                      className={`w-full px-3 py-2 bg-black border ${formErrors.cuit_number ? 'border-red-500' : 'border-cyan-400/30'} rounded-md text-cyan-100 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent`}
                    />
                    {formErrors.cuit_number && (
                      <p className="mt-1 text-sm text-red-400">{formErrors.cuit_number}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-cyan-300 mb-1">
                      Nombre Comercial*
                    </label>
                    <input
                      type="text"
                      name="trade_name"
                      value={editedRecord.trade_name}
                      onChange={handleInputChange}
                      className={`w-full px-3 py-2 bg-black border ${formErrors.trade_name ? 'border-red-500' : 'border-cyan-400/30'} rounded-md text-cyan-100 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent`}
                    />
                    {formErrors.trade_name && (
                      <p className="mt-1 text-sm text-red-400">{formErrors.trade_name}</p>
                    )}
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-cyan-300 mb-1">
                      Domicilio Legal*
                    </label>
                    <input
                      type="text"
                      name="legal_address"
                      value={editedRecord.legal_address}
                      onChange={handleInputChange}
                      className={`w-full px-3 py-2 bg-black border ${formErrors.legal_address ? 'border-red-500' : 'border-cyan-400/30'} rounded-md text-cyan-100 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent`}
                    />
                    {formErrors.legal_address && (
                      <p className="mt-1 text-sm text-red-400">{formErrors.legal_address}</p>
                    )}
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-cyan-300 mb-1">
                      Dirección Planta/Depósito*
                    </label>
                    <input
                      type="text"
                      name="plant_address"
                      value={editedRecord.plant_address}
                      onChange={handleInputChange}
                      className={`w-full px-3 py-2 bg-black border ${formErrors.plant_address ? 'border-red-500' : 'border-cyan-400/30'} rounded-md text-cyan-100 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent`}
                    />
                    {formErrors.plant_address && (
                      <p className="mt-1 text-sm text-red-400">{formErrors.plant_address}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-cyan-300 mb-1">
                      Teléfono*
                    </label>
                    <input
                      type="text"
                      name="phone_number"
                      value={editedRecord.phone_number}
                      onChange={handleInputChange}
                      className={`w-full px-3 py-2 bg-black border ${formErrors.phone_number ? 'border-red-500' : 'border-cyan-400/30'} rounded-md text-cyan-100 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent`}
                    />
                    {formErrors.phone_number && (
                      <p className="mt-1 text-sm text-red-400">{formErrors.phone_number}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-cyan-300 mb-1">
                      Correo Electrónico*
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={editedRecord.email}
                      onChange={handleInputChange}
                      className={`w-full px-3 py-2 bg-black border ${formErrors.email ? 'border-red-500' : 'border-cyan-400/30'} rounded-md text-cyan-100 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent`}
                    />
                    {formErrors.email && (
                      <p className="mt-1 text-sm text-red-400">{formErrors.email}</p>
                    )}
                  </div>
                </div>
              </div>
              
              {/* Representative Section */}
              <div className="border border-cyan-400/20 rounded-lg p-4">
                <h3 className="text-lg font-medium text-cyan-400 mb-4">Representante</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-cyan-300 mb-1">
                      Nombre del Representante*
                    </label>
                    <input
                      type="text"
                      name="rep_name"
                      value={editedRecord.rep_name}
                      onChange={handleInputChange}
                      className={`w-full px-3 py-2 bg-black border ${formErrors.rep_name ? 'border-red-500' : 'border-cyan-400/30'} rounded-md text-cyan-100 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent`}
                    />
                    {formErrors.rep_name && (
                      <p className="mt-1 text-sm text-red-400">{formErrors.rep_name}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-cyan-300 mb-1">
                      C.U.I.T. del Representante*
                    </label>
                    <input
                      type="text"
                      name="rep_cuit"
                      value={editedRecord.rep_cuit}
                      onChange={formatCUIT}
                      className={`w-full px-3 py-2 bg-black border ${formErrors.rep_cuit ? 'border-red-500' : 'border-cyan-400/30'} rounded-md text-cyan-100 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent`}
                    />
                    {formErrors.rep_cuit && (
                      <p className="mt-1 text-sm text-red-400">{formErrors.rep_cuit}</p>
                    )}
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-cyan-300 mb-1">
                      Domicilio del Representante*
                    </label>
                    <input
                      type="text"
                      name="rep_address"
                      value={editedRecord.rep_address}
                      onChange={handleInputChange}
                      className={`w-full px-3 py-2 bg-black border ${formErrors.rep_address ? 'border-red-500' : 'border-cyan-400/30'} rounded-md text-cyan-100 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent`}
                    />
                    {formErrors.rep_address && (
                      <p className="mt-1 text-sm text-red-400">{formErrors.rep_address}</p>
                    )}
                  </div>
                </div>
              </div>
              
              {/* Product Section */}
              <div className="border border-cyan-400/20 rounded-lg p-4">
                <h3 className="text-lg font-medium text-cyan-400 mb-4">Información del Producto</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-cyan-300 mb-1">
                      Descripción del Producto*
                    </label>
                    <textarea
                      name="product_info"
                      value={editedRecord.product_info}
                      onChange={handleInputChange}
                      rows={3}
                      className={`w-full px-3 py-2 bg-black border ${formErrors.product_info ? 'border-red-500' : 'border-cyan-400/30'} rounded-md text-cyan-100 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent`}
                    />
                    {formErrors.product_info && (
                      <p className="mt-1 text-sm text-red-400">{formErrors.product_info}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-cyan-300 mb-1">
                      Código del Producto*
                    </label>
                    <input
                      type="text"
                      name="product_code"
                      value={editedRecord.product_code}
                      onChange={handleInputChange}
                      className={`w-full px-3 py-2 bg-black border ${formErrors.product_code ? 'border-red-500' : 'border-cyan-400/30'} rounded-md text-cyan-100 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent`}
                    />
                    {formErrors.product_code && (
                      <p className="mt-1 text-sm text-red-400">{formErrors.product_code}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-cyan-300 mb-1">
                      Fabricante*
                    </label>
                    <input
                      type="text"
                      name="manufacturer"
                      value={editedRecord.manufacturer}
                      onChange={handleInputChange}
                      className={`w-full px-3 py-2 bg-black border ${formErrors.manufacturer ? 'border-red-500' : 'border-cyan-400/30'} rounded-md text-cyan-100 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent`}
                    />
                    {formErrors.manufacturer && (
                      <p className="mt-1 text-sm text-red-400">{formErrors.manufacturer}</p>
                    )}
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-cyan-300 mb-1">
                      Identificación del Producto*
                    </label>
                    <textarea
                      name="product_id"
                      value={editedRecord.product_id}
                      onChange={handleInputChange}
                      rows={3}
                      className={`w-full px-3 py-2 bg-black border ${formErrors.product_id ? 'border-red-500' : 'border-cyan-400/30'} rounded-md text-cyan-100 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent`}
                    />
                    {formErrors.product_id && (
                      <p className="mt-1 text-sm text-red-400">{formErrors.product_id}</p>
                    )}
                  </div>
                </div>
              </div>
              
              {/* Regulations Section */}
              <div className="border border-cyan-400/20 rounded-lg p-4">
                <h3 className="text-lg font-medium text-cyan-400 mb-4">Normas y Conformidad</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-cyan-300 mb-1">
                      Regulaciones Aplicables*
                    </label>
                    <input
                      type="text"
                      name="regulations"
                      value={editedRecord.regulations}
                      onChange={handleInputChange}
                      className={`w-full px-3 py-2 bg-black border ${formErrors.regulations ? 'border-red-500' : 'border-cyan-400/30'} rounded-md text-cyan-100 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent`}
                    />
                    {formErrors.regulations && (
                      <p className="mt-1 text-sm text-red-400">{formErrors.regulations}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-cyan-300 mb-1">
                      Normas Técnicas*
                    </label>
                    <input
                      type="text"
                      name="standards"
                      value={editedRecord.standards}
                      onChange={handleInputChange}
                      className={`w-full px-3 py-2 bg-black border ${formErrors.standards ? 'border-red-500' : 'border-cyan-400/30'} rounded-md text-cyan-100 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent`}
                    />
                    {formErrors.standards && (
                      <p className="mt-1 text-sm text-red-400">{formErrors.standards}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-cyan-300 mb-1">
                      Referencia de Evaluación
                    </label>
                    <input
                      type="text"
                      name="assessment_reference"
                      value={editedRecord.assessment_reference || ''}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 bg-black border border-cyan-400/30 rounded-md text-cyan-100 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-cyan-300 mb-1">
                      OEC Interviniente
                    </label>
                    <input
                      type="text"
                      name="intervening_oec"
                      value={editedRecord.intervening_oec || ''}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 bg-black border border-cyan-400/30 rounded-md text-cyan-100 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-cyan-300 mb-1">
                      Enlace a Declaración
                    </label>
                    <input
                      type="url"
                      name="declaration_link"
                      value={editedRecord.declaration_link || ''}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 bg-black border border-cyan-400/30 rounded-md text-cyan-100 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent"
                    />
                  </div>
                </div>
              </div>
              
              <div className="flex justify-end space-x-4 mt-6">
                <button 
                  onClick={() => setEditModalOpen(false)}
                  className="px-4 py-2 bg-gray-800/50 text-gray-100 rounded-md border border-gray-600 hover:bg-gray-700/50 transition-colors flex items-center"
                >
                  <XCircle size={18} className="mr-2" />
                  Cancelar
                </button>
                <button 
                  onClick={handleSaveChanges}
                  className="px-4 py-2 bg-cyan-800/50 text-cyan-100 rounded-md border border-cyan-400/30 hover:bg-cyan-700/50 transition-colors flex items-center"
                >
                  <Save size={18} className="mr-2" />
                  Guardar Cambios
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Delete Confirmation Modal */}
      {deleteModalOpen && selectedRecord && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-black/80 border border-red-500/30 rounded-lg max-w-md w-full p-6">
            <div className="flex items-center justify-center mb-4">
              <div className="bg-red-900/30 rounded-full p-3">
                <AlertTriangle size={28} className="text-red-500" />
              </div>
            </div>
            
            <h2 className="text-xl font-bold text-white text-center mb-2">
              Confirmar Eliminación
            </h2>
            
            <p className="text-gray-300 text-center mb-6">
              ¿Está seguro que desea eliminar el registro de <span className="font-semibold text-white">{selectedRecord.trade_name}</span>? Esta acción no se puede deshacer.
            </p>
            
            <div className="flex justify-center space-x-4">
              <button 
                onClick={() => setDeleteModalOpen(false)}
                className="px-4 py-2 bg-gray-800/50 text-gray-100 rounded-md border border-gray-600 hover:bg-gray-700/50 transition-colors"
              >
                Cancelar
              </button>
              <button 
                onClick={handleConfirmDelete}
                className="px-4 py-2 bg-red-900/50 text-red-100 rounded-md border border-red-500/30 hover:bg-red-800/50 transition-colors"
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}