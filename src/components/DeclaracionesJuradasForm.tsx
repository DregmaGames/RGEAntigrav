import React, { useState, useEffect } from 'react';
import { AlertCircle, FileText, User, Briefcase, Building, CheckCircle } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface FormData {
  // Identification Section
  djcId: string;
  businessName: string;
  cuitNumber: string;
  tradeName: string;
  legalAddress: string;
  plantAddress: string;
  phoneNumber: string;
  email: string;

  // Representative Information
  repName: string;
  repAddress: string;
  repCuit: string;

  // Product Details
  productInfo: string; // New field for product information
  productCode: string;
  manufacturer: string;
  productId: string;
  
  // Regulations and Conformity
  regulations: string;
  standards: string;
  assessmentReference: string;
  interveningOEC: string;
  declarationLink: string;

  // Authentication
  signature: boolean;
}

type FormErrors = {
  [key in keyof FormData]?: string;
};

export default function DeclaracionesJuradasForm() {
  const { language } = useLanguage();
  const { user } = useAuth(); // Get user from auth context
  const [formData, setFormData] = useState<FormData>({
    djcId: '',
    businessName: '',
    cuitNumber: '',
    tradeName: '',
    legalAddress: '',
    plantAddress: '',
    phoneNumber: '',
    email: '',
    repName: '',
    repAddress: '',
    repCuit: '',
    productInfo: '',
    productCode: '',
    manufacturer: '',
    productId: '',
    regulations: '',
    standards: '',
    assessmentReference: '',
    interveningOEC: '',
    declarationLink: '',
    signature: false
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};
    let isValid = true;

    // Identification Section Validation
    if (!formData.djcId.trim()) {
      newErrors.djcId = 'Número de Identificación DJC es requerido';
      isValid = false;
    } else if (!/^\d+$/.test(formData.djcId)) {
      newErrors.djcId = 'Número de Identificación DJC debe ser numérico';
      isValid = false;
    }

    if (!formData.businessName.trim()) {
      newErrors.businessName = 'Razón Social es requerida';
      isValid = false;
    }

    if (!formData.cuitNumber.trim()) {
      newErrors.cuitNumber = 'C.U.I.T. N° es requerido';
      isValid = false;
    } else if (!/^\d{2}-\d{8}-\d$/.test(formData.cuitNumber)) {
      newErrors.cuitNumber = 'C.U.I.T. debe tener el formato: XX-XXXXXXXX-X';
      isValid = false;
    }

    if (!formData.tradeName.trim()) {
      newErrors.tradeName = 'Nombre Comercial o Marca Registrada es requerido';
      isValid = false;
    }

    if (!formData.legalAddress.trim()) {
      newErrors.legalAddress = 'Domicilio Legal es requerido';
      isValid = false;
    }

    if (!formData.plantAddress.trim()) {
      newErrors.plantAddress = 'Domicilio de la planta es requerido';
      isValid = false;
    }

    if (!formData.phoneNumber.trim()) {
      newErrors.phoneNumber = 'Teléfono es requerido';
      isValid = false;
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Correo Electrónico es requerido';
      isValid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Por favor ingrese un correo electrónico válido';
      isValid = false;
    }

    // Representative Information Validation
    if (!formData.repName.trim()) {
      newErrors.repName = 'Nombre y Apellido / Razón Social del Representante es requerido';
      isValid = false;
    }

    if (!formData.repAddress.trim()) {
      newErrors.repAddress = 'Domicilio Legal del Representante es requerido';
      isValid = false;
    }

    if (!formData.repCuit.trim()) {
      newErrors.repCuit = 'C.U.I.T. N° del Representante es requerido';
      isValid = false;
    } else if (!/^\d{2}-\d{8}-\d$/.test(formData.repCuit)) {
      newErrors.repCuit = 'C.U.I.T. debe tener el formato: XX-XXXXXXXX-X';
      isValid = false;
    }

    // Product Details Validation
    if (!formData.productInfo.trim()) {
      newErrors.productInfo = 'Información del Producto es requerida';
      isValid = false;
    }
    
    if (!formData.productCode.trim()) {
      newErrors.productCode = 'Código de Identificación Único del Producto es requerido';
      isValid = false;
    }

    if (!formData.manufacturer.trim()) {
      newErrors.manufacturer = 'Fabricante es requerido';
      isValid = false;
    }

    if (!formData.productId.trim()) {
      newErrors.productId = 'Identificación del producto es requerida';
      isValid = false;
    }

    // Regulations and Conformity Validation
    if (!formData.regulations.trim()) {
      newErrors.regulations = 'Reglamento/s Aplicable/s es requerido';
      isValid = false;
    }

    if (!formData.standards.trim()) {
      newErrors.standards = 'Norma/s Técnica/s es requerido';
      isValid = false;
    }

    // Authentication Validation
    if (!formData.signature) {
      newErrors.signature = 'Confirmación es requerida';
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    
    // Clear the error when user starts typing
    if (errors[name as keyof FormData]) {
      setErrors({ ...errors, [name]: undefined });
    }
  };

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setFormData({ ...formData, [name]: checked });
    
    // Clear the error when user checks the box
    if (errors[name as keyof FormData]) {
      setErrors({ ...errors, [name]: undefined });
    }
  };

  const formatCUIT = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    
    // Remove all non-digit characters
    const digits = value.replace(/\D/g, '');
    
    if (digits.length <= 2) {
      setFormData({ ...formData, [name]: digits });
    } else if (digits.length <= 10) {
      setFormData({ ...formData, [name]: `${digits.slice(0, 2)}-${digits.slice(2)}` });
    } else {
      setFormData({ 
        ...formData, 
        [name]: `${digits.slice(0, 2)}-${digits.slice(2, 10)}-${digits.slice(10, 11)}` 
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    // Check if user is authenticated
    if (!user) {
      setSubmitError('Debe iniciar sesión para enviar el formulario');
      return;
    }
    
    setLoading(true);
    setSubmitError(null);
    
    try {
      // Prepare form data for submission to Supabase
      const djcData = {
        djc_id: formData.djcId,
        business_name: formData.businessName,
        cuit_number: formData.cuitNumber,
        trade_name: formData.tradeName,
        legal_address: formData.legalAddress,
        plant_address: formData.plantAddress,
        phone_number: formData.phoneNumber,
        email: formData.email,
        rep_name: formData.repName,
        rep_address: formData.repAddress,
        rep_cuit: formData.repCuit,
        product_info: formData.productInfo,
        product_code: formData.productCode,
        manufacturer: formData.manufacturer,
        product_id: formData.productId,
        regulations: formData.regulations,
        standards: formData.standards,
        assessment_reference: formData.assessmentReference || null,
        intervening_oec: formData.interveningOEC || null,
        declaration_link: formData.declarationLink || null,
        created_at: new Date().toISOString(),
      };
      
      // Insert data into Supabase
      const { error } = await supabase
        .from('djc_records')
        .insert([djcData]);
      
      if (error) {
        throw new Error(error.message);
      }
      
      setSubmitted(true);
      
      // Reset form after submission
      setFormData({
        djcId: '',
        businessName: '',
        cuitNumber: '',
        tradeName: '',
        legalAddress: '',
        plantAddress: '',
        phoneNumber: '',
        email: '',
        repName: '',
        repAddress: '',
        repCuit: '',
        productInfo: '',
        productCode: '',
        manufacturer: '',
        productId: '',
        regulations: '',
        standards: '',
        assessmentReference: '',
        interveningOEC: '',
        declarationLink: '',
        signature: false
      });
    } catch (error) {
      console.error('Error submitting form:', error);
      setSubmitError(error instanceof Error ? error.message : 'Ocurrió un error al enviar el formulario');
    } finally {
      setLoading(false);
    }
  };

  // No longer show message for non-admin users since all users with admin panel access can use this function
  return (
    <div className="bg-black/50 border border-cyan-400/20 rounded-lg p-6">
      <h1 className="text-2xl font-bold text-cyan-400 mb-4">Declaraciones Juradas</h1>
      <p className="text-gray-300 mb-6">Complete el formulario con los datos requeridos para la declaración jurada.</p>
      
      {submitted ? (
        <div className="bg-green-900/30 border border-green-400 p-4 rounded-md mb-4">
          <p className="text-green-300 flex items-center">
            <CheckCircle className="h-5 w-5 mr-2" />
            La declaración jurada ha sido enviada exitosamente.
          </p>
          <button 
            onClick={() => setSubmitted(false)}
            className="mt-3 px-4 py-2 bg-green-800/50 text-green-100 rounded-md hover:bg-green-700/50 transition-colors"
          >
            Crear nueva declaración
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-8">
          {submitError && (
            <div className="bg-red-900/30 border border-red-400 p-4 rounded-md mb-4">
              <p className="text-red-300 flex items-center">
                <AlertCircle className="h-5 w-5 mr-2" />
                {submitError}
              </p>
            </div>
          )}
          
          {/* Identification Section */}
          <fieldset className="border border-cyan-400/20 rounded-lg p-4">
            <legend className="px-2 text-cyan-400 font-medium">
              <div className="flex items-center">
                <Building className="h-5 w-5 mr-2" />
                <span>Identificación</span>
              </div>
            </legend>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="djcId" className="block text-sm font-medium text-cyan-300 mb-1">
                  Número de Identificación de DJC*
                </label>
                <input
                  type="text"
                  id="djcId"
                  name="djcId"
                  value={formData.djcId}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 bg-black border ${errors.djcId ? 'border-red-500' : 'border-cyan-400/30'} rounded-md text-cyan-100 placeholder-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent`}
                  placeholder="Ej. 12345"
                />
                {errors.djcId && (
                  <p className="mt-1 text-sm text-red-400 flex items-center">
                    <AlertCircle className="h-4 w-4 mr-1" />
                    {errors.djcId}
                  </p>
                )}
              </div>
              
              <div>
                <label htmlFor="businessName" className="block text-sm font-medium text-cyan-300 mb-1">
                  Razón Social*
                </label>
                <input
                  type="text"
                  id="businessName"
                  name="businessName"
                  value={formData.businessName}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 bg-black border ${errors.businessName ? 'border-red-500' : 'border-cyan-400/30'} rounded-md text-cyan-100 placeholder-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent`}
                  placeholder="Ej. Rios Global Experts S.A."
                />
                {errors.businessName && (
                  <p className="mt-1 text-sm text-red-400 flex items-center">
                    <AlertCircle className="h-4 w-4 mr-1" />
                    {errors.businessName}
                  </p>
                )}
              </div>
              
              <div>
                <label htmlFor="cuitNumber" className="block text-sm font-medium text-cyan-300 mb-1">
                  C.U.I.T. N°*
                </label>
                <input
                  type="text"
                  id="cuitNumber"
                  name="cuitNumber"
                  value={formData.cuitNumber}
                  onChange={formatCUIT}
                  className={`w-full px-3 py-2 bg-black border ${errors.cuitNumber ? 'border-red-500' : 'border-cyan-400/30'} rounded-md text-cyan-100 placeholder-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent`}
                  placeholder="XX-XXXXXXXX-X"
                />
                {errors.cuitNumber && (
                  <p className="mt-1 text-sm text-red-400 flex items-center">
                    <AlertCircle className="h-4 w-4 mr-1" />
                    {errors.cuitNumber}
                  </p>
                )}
              </div>
              
              <div>
                <label htmlFor="tradeName" className="block text-sm font-medium text-cyan-300 mb-1">
                  Nombre Comercial o Marca Registrada*
                </label>
                <input
                  type="text"
                  id="tradeName"
                  name="tradeName"
                  value={formData.tradeName}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 bg-black border ${errors.tradeName ? 'border-red-500' : 'border-cyan-400/30'} rounded-md text-cyan-100 placeholder-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent`}
                  placeholder="Ej. RGE"
                />
                {errors.tradeName && (
                  <p className="mt-1 text-sm text-red-400 flex items-center">
                    <AlertCircle className="h-4 w-4 mr-1" />
                    {errors.tradeName}
                  </p>
                )}
              </div>
              
              <div className="md:col-span-2">
                <label htmlFor="legalAddress" className="block text-sm font-medium text-cyan-300 mb-1">
                  Domicilio Legal*
                </label>
                <input
                  type="text"
                  id="legalAddress"
                  name="legalAddress"
                  value={formData.legalAddress}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 bg-black border ${errors.legalAddress ? 'border-red-500' : 'border-cyan-400/30'} rounded-md text-cyan-100 placeholder-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent`}
                  placeholder="Ej. Av. Corrientes 1234, CABA"
                />
                {errors.legalAddress && (
                  <p className="mt-1 text-sm text-red-400 flex items-center">
                    <AlertCircle className="h-4 w-4 mr-1" />
                    {errors.legalAddress}
                  </p>
                )}
              </div>
              
              <div className="md:col-span-2">
                <label htmlFor="plantAddress" className="block text-sm font-medium text-cyan-300 mb-1">
                  Domicilio de la planta de producción o del depósito del importador*
                </label>
                <input
                  type="text"
                  id="plantAddress"
                  name="plantAddress"
                  value={formData.plantAddress}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 bg-black border ${errors.plantAddress ? 'border-red-500' : 'border-cyan-400/30'} rounded-md text-cyan-100 placeholder-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent`}
                  placeholder="Ej. Av. Belgrano 1234, CABA"
                />
                {errors.plantAddress && (
                  <p className="mt-1 text-sm text-red-400 flex items-center">
                    <AlertCircle className="h-4 w-4 mr-1" />
                    {errors.plantAddress}
                  </p>
                )}
              </div>
              
              <div>
                <label htmlFor="phoneNumber" className="block text-sm font-medium text-cyan-300 mb-1">
                  Teléfono*
                </label>
                <input
                  type="tel"
                  id="phoneNumber"
                  name="phoneNumber"
                  value={formData.phoneNumber}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 bg-black border ${errors.phoneNumber ? 'border-red-500' : 'border-cyan-400/30'} rounded-md text-cyan-100 placeholder-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent`}
                  placeholder="Ej. +54 11 1234-5678"
                />
                {errors.phoneNumber && (
                  <p className="mt-1 text-sm text-red-400 flex items-center">
                    <AlertCircle className="h-4 w-4 mr-1" />
                    {errors.phoneNumber}
                  </p>
                )}
              </div>
              
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-cyan-300 mb-1">
                  Correo Electrónico*
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 bg-black border ${errors.email ? 'border-red-500' : 'border-cyan-400/30'} rounded-md text-cyan-100 placeholder-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent`}
                  placeholder="correo@ejemplo.com"
                />
                {errors.email && (
                  <p className="mt-1 text-sm text-red-400 flex items-center">
                    <AlertCircle className="h-4 w-4 mr-1" />
                    {errors.email}
                  </p>
                )}
              </div>
            </div>
          </fieldset>
          
          {/* Representative Information */}
          <fieldset className="border border-cyan-400/20 rounded-lg p-4">
            <legend className="px-2 text-cyan-400 font-medium">
              <div className="flex items-center">
                <User className="h-5 w-5 mr-2" />
                <span>Información del Representante</span>
              </div>
            </legend>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="repName" className="block text-sm font-medium text-cyan-300 mb-1">
                  Nombre y Apellido / Razón Social Representante Autorizado*
                </label>
                <input
                  type="text"
                  id="repName"
                  name="repName"
                  value={formData.repName}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 bg-black border ${errors.repName ? 'border-red-500' : 'border-cyan-400/30'} rounded-md text-cyan-100 placeholder-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent`}
                  placeholder="Ej. Juan Pérez"
                />
                {errors.repName && (
                  <p className="mt-1 text-sm text-red-400 flex items-center">
                    <AlertCircle className="h-4 w-4 mr-1" />
                    {errors.repName}
                  </p>
                )}
              </div>
              
              <div>
                <label htmlFor="repCuit" className="block text-sm font-medium text-cyan-300 mb-1">
                  C.U.I.T. N° (Representante)*
                </label>
                <input
                  type="text"
                  id="repCuit"
                  name="repCuit"
                  value={formData.repCuit}
                  onChange={formatCUIT}
                  className={`w-full px-3 py-2 bg-black border ${errors.repCuit ? 'border-red-500' : 'border-cyan-400/30'} rounded-md text-cyan-100 placeholder-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent`}
                  placeholder="XX-XXXXXXXX-X"
                />
                {errors.repCuit && (
                  <p className="mt-1 text-sm text-red-400 flex items-center">
                    <AlertCircle className="h-4 w-4 mr-1" />
                    {errors.repCuit}
                  </p>
                )}
              </div>
              
              <div className="md:col-span-2">
                <label htmlFor="repAddress" className="block text-sm font-medium text-cyan-300 mb-1">
                  Domicilio Legal (Representante)*
                </label>
                <input
                  type="text"
                  id="repAddress"
                  name="repAddress"
                  value={formData.repAddress}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 bg-black border ${errors.repAddress ? 'border-red-500' : 'border-cyan-400/30'} rounded-md text-cyan-100 placeholder-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent`}
                  placeholder="Ej. Av. Santa Fe 1234, CABA"
                />
                {errors.repAddress && (
                  <p className="mt-1 text-sm text-red-400 flex items-center">
                    <AlertCircle className="h-4 w-4 mr-1" />
                    {errors.repAddress}
                  </p>
                )}
              </div>
            </div>
          </fieldset>
          
          {/* Product Information */}
          <fieldset className="border border-cyan-400/20 rounded-lg p-4">
            <legend className="px-2 text-cyan-400 font-medium">
              <div className="flex items-center">
                <Briefcase className="h-5 w-5 mr-2" />
                <span>Información del Producto (por producto o familia de productos)</span>
              </div>
            </legend>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* New field for Información del Producto */}
              <div className="md:col-span-2">
                <label htmlFor="productInfo" className="block text-sm font-medium text-cyan-300 mb-1">
                  Información del Producto*
                </label>
                <textarea
                  id="productInfo"
                  name="productInfo"
                  rows={3}
                  value={formData.productInfo}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 bg-black border ${errors.productInfo ? 'border-red-500' : 'border-cyan-400/30'} rounded-md text-cyan-100 placeholder-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent`}
                  placeholder="Describa el producto o familia de productos"
                />
                {errors.productInfo && (
                  <p className="mt-1 text-sm text-red-400 flex items-center">
                    <AlertCircle className="h-4 w-4 mr-1" />
                    {errors.productInfo}
                  </p>
                )}
              </div>
              
              <div>
                <label htmlFor="productCode" className="block text-sm font-medium text-cyan-300 mb-1">
                  Código de Identificación Único del Producto*
                </label>
                <input
                  type="text"
                  id="productCode"
                  name="productCode"
                  value={formData.productCode}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 bg-black border ${errors.productCode ? 'border-red-500' : 'border-cyan-400/30'} rounded-md text-cyan-100 placeholder-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent`}
                  placeholder="Ej. ABC123XYZ"
                />
                {errors.productCode && (
                  <p className="mt-1 text-sm text-red-400 flex items-center">
                    <AlertCircle className="h-4 w-4 mr-1" />
                    {errors.productCode}
                  </p>
                )}
              </div>
              
              <div>
                <label htmlFor="manufacturer" className="block text-sm font-medium text-cyan-300 mb-1">
                  Fabricante*
                </label>
                <input
                  type="text"
                  id="manufacturer"
                  name="manufacturer"
                  value={formData.manufacturer}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 bg-black border ${errors.manufacturer ? 'border-red-500' : 'border-cyan-400/30'} rounded-md text-cyan-100 placeholder-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent`}
                  placeholder="Ej. Fabricante S.A."
                />
                {errors.manufacturer && (
                  <p className="mt-1 text-sm text-red-400 flex items-center">
                    <AlertCircle className="h-4 w-4 mr-1" />
                    {errors.manufacturer}
                  </p>
                )}
              </div>
              
              <div className="md:col-span-2">
                <label htmlFor="productId" className="block text-sm font-medium text-cyan-300 mb-1">
                  Identificación del producto*
                </label>
                <textarea
                  id="productId"
                  name="productId"
                  rows={3}
                  value={formData.productId}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 bg-black border ${errors.productId ? 'border-red-500' : 'border-cyan-400/30'} rounded-md text-cyan-100 placeholder-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent`}
                  placeholder="Ej. Descripción detallada del producto"
                />
                {errors.productId && (
                  <p className="mt-1 text-sm text-red-400 flex items-center">
                    <AlertCircle className="h-4 w-4 mr-1" />
                    {errors.productId}
                  </p>
                )}
              </div>
            </div>
          </fieldset>
          
          {/* Regulations and Conformity */}
          <fieldset className="border border-cyan-400/20 rounded-lg p-4">
            <legend className="px-2 text-cyan-400 font-medium">
              <div className="flex items-center">
                <FileText className="h-5 w-5 mr-2" />
                <span>Normas y Evaluación de la conformidad</span>
              </div>
            </legend>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="regulations" className="block text-sm font-medium text-cyan-300 mb-1">
                  Reglamento/s Aplicable/s*
                </label>
                <input
                  type="text"
                  id="regulations"
                  name="regulations"
                  value={formData.regulations}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 bg-black border ${errors.regulations ? 'border-red-500' : 'border-cyan-400/30'} rounded-md text-cyan-100 placeholder-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent`}
                  placeholder="Ej. Resolución 123/2023"
                />
                {errors.regulations && (
                  <p className="mt-1 text-sm text-red-400 flex items-center">
                    <AlertCircle className="h-4 w-4 mr-1" />
                    {errors.regulations}
                  </p>
                )}
              </div>
              
              <div>
                <label htmlFor="standards" className="block text-sm font-medium text-cyan-300 mb-1">
                  Norma/s Técnica/s*
                </label>
                <input
                  type="text"
                  id="standards"
                  name="standards"
                  value={formData.standards}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 bg-black border ${errors.standards ? 'border-red-500' : 'border-cyan-400/30'} rounded-md text-cyan-100 placeholder-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent`}
                  placeholder="Ej. IRAM 12345"
                />
                {errors.standards && (
                  <p className="mt-1 text-sm text-red-400 flex items-center">
                    <AlertCircle className="h-4 w-4 mr-1" />
                    {errors.standards}
                  </p>
                )}
              </div>
              
              <div>
                <label htmlFor="assessmentReference" className="block text-sm font-medium text-cyan-300 mb-1">
                  Referencia al Documento de Evaluación de la Conformidad
                </label>
                <input
                  type="text"
                  id="assessmentReference"
                  name="assessmentReference"
                  value={formData.assessmentReference}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 bg-black border border-cyan-400/30 rounded-md text-cyan-100 placeholder-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent"
                  placeholder="Ej. Certificado N° 12345"
                />
              </div>
              
              <div>
                <label htmlFor="interveningOEC" className="block text-sm font-medium text-cyan-300 mb-1">
                  Datos del OEC Interviniente
                </label>
                <input
                  type="text"
                  id="interveningOEC"
                  name="interveningOEC"
                  value={formData.interveningOEC}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 bg-black border border-cyan-400/30 rounded-md text-cyan-100 placeholder-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent"
                  placeholder="Ej. Organismo Certificador XYZ"
                />
              </div>
              
              <div>
                <label htmlFor="declarationLink" className="block text-sm font-medium text-cyan-300 mb-1">
                  Enlace a la copia de la Declaración de la Conformidad
                </label>
                <input
                  type="url"
                  id="declarationLink"
                  name="declarationLink"
                  value={formData.declarationLink}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 bg-black border border-cyan-400/30 rounded-md text-cyan-100 placeholder-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent"
                  placeholder="https://ejemplo.com/declaracion.pdf"
                />
              </div>
            </div>
          </fieldset>
          
          {/* Authentication */}
          <fieldset className="border border-cyan-400/20 rounded-lg p-4">
            <legend className="px-2 text-cyan-400 font-medium">
              <div className="flex items-center">
                <FileText className="h-5 w-5 mr-2" />
                <span>Autenticación</span>
              </div>
            </legend>
            
            <div className="grid grid-cols-1 gap-4">
              <div>
                <div className="flex items-start">
                  <div className="flex items-center h-5">
                    <input
                      id="signature"
                      name="signature"
                      type="checkbox"
                      checked={formData.signature}
                      onChange={handleCheckboxChange}
                      className="w-4 h-4 text-cyan-400 border-cyan-400/30 rounded focus:ring-cyan-400 focus:ring-offset-black"
                    />
                  </div>
                  <div className="ml-3 text-sm">
                    <label htmlFor="signature" className="text-cyan-300">
                      Confirmo que la información proporcionada es correcta y acepto los términos y condiciones*
                    </label>
                  </div>
                </div>
                {errors.signature && (
                  <p className="mt-1 text-sm text-red-400 flex items-center">
                    <AlertCircle className="h-4 w-4 mr-1" />
                    {errors.signature}
                  </p>
                )}
              </div>
            </div>
          </fieldset>
          
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 bg-cyan-800/50 text-cyan-100 rounded-md border border-cyan-400/30 hover:bg-cyan-700/50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-400 disabled:opacity-50 transition-colors flex items-center"
            >
              {loading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-cyan-300" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Procesando...
                </>
              ) : (
                'Enviar Declaración Jurada'
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}