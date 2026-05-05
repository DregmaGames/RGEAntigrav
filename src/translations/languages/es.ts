export const es = {
  nav: {
    home: 'Inicio',
    services: 'Servicios',
    about: 'Nosotros',
    contact: 'Contacto'
  },
  hero: {
    title: 'Conectando Fronteras',
    subtitle: 'Impulsando Futuro',
    description: 'Transformamos ideas en resultados con soluciones estratégicas en comercio internacional, inteligencia artificial, diseño creativo e ingeniería. Más de 15 años de experiencia nos respaldan como aliados clave para impulsar tu éxito.',
    cta: 'Comenzar'
  },
  services: {
    title: 'Nuestros Servicios',
    subtitle: 'Soluciones integrales adaptadas a las necesidades de tu empresa',
    items: [
      {
        title: 'Comercio Exterior',
        features: [
          'Gestión integral de procesos aduaneros, incluyendo el despacho aduanero para garantizar el cumplimiento normativo y la fluidez en la operación.',
          'Confección de carpetas técnicas, declaraciones de conformidad y boletines analíticos.',
          'Asesoramiento en regulaciones internacionales, auditorías internas y cumplimiento normativo.'
        ]
      },
      {
        title: 'Ingeniería',
        features: [
          'Realizamos análisis integrales de proyectos para identificar oportunidades de mejora y maximizar resultados.',
          'Llevamos a cabo auditorías detalladas y estudios personalizados de instalaciones para garantizar la eficiencia y cumplimiento normativo.',
          'Proveemos soluciones estratégicas basadas en datos para optimizar el crecimiento y la toma de decisiones empresariales.'
        ]
      },
      {
        title: 'Diseño',
        features: [
          'Diseño de páginas web: Creación de sitios funcionales, intuitivos y visualmente atractivos que destacan en el mercado digital.',
          'Identidad corporativa: Diseño de logotipos, manuales de marca y materiales visuales. Creamos identidades únicas que reflejan la esencia de tu marca.',
          'Materiales visuales: Desarrollo de piezas gráficas innovadoras para reforzar tu comunicación visual.'
        ]
      },
      {
        title: 'Capacitación',
        features: [
          'Programas personalizados para desarrollar habilidades en comercio exterior, tecnología y diseño.',
          'Talleres y capacitaciones prácticas adaptadas a las necesidades específicas de tu equipo.',
          'Actualización constante en tendencias y herramientas que impulsan el crecimiento empresarial.'
        ]
      }
    ]
  },
  about: {
    title: 'Sobre Rios Global Experts',
    description: 'Rios Global Experts cuenta con más de 15 años de experiencia ofreciendo soluciones innovadoras y personalizadas en diversas áreas clave como asesoría en importaciones y exportaciones, implementación de inteligencia artificial en empresas y diseño de imagen corporativa. Nuestro compromiso con la excelencia nos ha permitido posicionarnos como un aliado estratégico para empresas alrededor del mundo, brindando un servicio integral que combina conocimiento, innovación y un enfoque centrado en resultados.',
    years: 'Años de Excelencia',
    yearsDescription: 'Entregando resultados excepcionales desde el inicio'
  },
  contact: {
    title: 'Contáctanos',
    subtitle: 'Comunícate con nuestros expertos hoy',
    form: {
      name: 'Nombre',
      email: 'Correo',
      message: 'Mensaje',
      submit: 'Enviar Mensaje'
    },
    info: {
      email: 'Correo',
      phone: 'Teléfono',
      location: 'Ubicación'
    }
  },
  auth: {
    clientAccess: 'Acceso a Clientes',
    signOut: 'Cerrar Sesión',
    loginTitle: 'Iniciar Sesión',
    registerTitle: 'Registrarse',
    email: 'Correo electrónico',
    password: 'Contraseña',
    loginButton: 'Iniciar Sesión',
    loading: 'Iniciando sesión...',
    forgotPassword: '¿Olvidaste tu contraseña?',
    close: 'Cerrar',
    invalidEmail: 'Por favor ingresa un correo electrónico válido',
    invalidPassword: 'La contraseña debe tener al menos 8 caracteres',
    genericError: 'Ocurrió un error. Por favor intenta nuevamente.'
  },
  newAuth: {
    loginTitle: 'Acceso de Administrador',
    email: 'Correo Electrónico',
    password: 'Contraseña',
    loginButton: 'Acceder al Panel',
    loading: 'Verificando...',
    forgotPassword: '¿Olvidaste tu contraseña?',
    invalidEmail: 'Por favor ingresa un correo electrónico válido',
    invalidPassword: 'La contraseña debe tener al menos 8 caracteres',
    invalidCredentials: 'Correo o contraseña inválidos',
    genericError: 'Error de autenticación. Por favor intenta nuevamente.',
    loginSuccess: '¡Inicio de sesión exitoso! Redirigiendo al panel...'
  },
  declaracionesJuradas: {
    title: 'Declaraciones Juradas',
    subtitle: 'Complete el formulario con la información requerida',
    form: {
      identification: 'Identificación',
      representative: 'Información del Representante',
      product: 'Detalles del Producto',
      authentication: 'Autenticación',
      submit: 'Enviar Declaración',
      processing: 'Procesando...',
      success: 'Declaración enviada exitosamente',
      newDeclaration: 'Crear nueva declaración'
    },
    fields: {
      djcId: 'Número de Identificación DJC',
      businessName: 'Razón Social',
      cuitNumber: 'Número CUIT',
      tradeName: 'Nombre Comercial/Marca Registrada',
      legalAddress: 'Domicilio Legal',
      plantAddress: 'Dirección Planta/Depósito Importador',
      phoneNumber: 'Número de Teléfono',
      email: 'Correo Electrónico',
      repName: 'Nombre del Representante Autorizado',
      repAddress: 'Domicilio Legal del Representante',
      repCuit: 'CUIT del Representante',
      productCode: 'Código de Identificación Único del Producto',
      manufacturer: 'Fabricante',
      productId: 'Identificación del Producto',
      regulations: 'Regulaciones Aplicables',
      standards: 'Normas Técnicas',
      assessmentProcedure: 'Procedimiento de Evaluación de Conformidad',
      assessmentReference: 'Referencia del Documento de Evaluación',
      interveningOEC: 'Datos del OEC Interviniente',
      declarationLink: 'Enlace a Copia de Declaración de Conformidad',
      place: 'Lugar',
      date: 'Fecha',
      signature: 'Confirmo que la información proporcionada es correcta y acepto los términos y condiciones'
    },
    errors: {
      required: 'Este campo es requerido',
      invalidEmail: 'Por favor ingresa un correo electrónico válido',
      invalidCUIT: 'El CUIT debe tener el formato XX-XXXXXXXX-X',
      invalidFormat: 'Formato inválido'
    }
  }
};