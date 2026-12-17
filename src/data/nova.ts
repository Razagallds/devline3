/** Nova POS: funciones y planes. Los usa la página /nova-pos y el asistente del chat (api/chat.ts). */
export interface Plan {
    name: string;
    /** Precio mensual en soles, IGV incluido. */
    price: number;
    /** Qué cubre el precio: "por local" o lo que incluye (Pro: hasta 3 sucursales). */
    per: string;
    desc: string;
    items: string[];
    ideal: string;
    /** La sucursal adicional cuesta el precio del plan con este descuento (0.3 = 30%). */
    extraBranchDiscount?: number;
    featured?: boolean;
}

/** S/ con dos decimales solo si hacen falta: 49 -> "49", 34.3 -> "34.30". */
export const soles = (n: number): string => (Number.isInteger(n) ? String(n) : n.toFixed(2));
export const extraBranch = (pl: Plan): number | null =>
    pl.extraBranchDiscount ? Math.round(pl.price * (1 - pl.extraBranchDiscount) * 100) / 100 : null;

export const features: [name: string, items: string[]][] = [
    ['Punto de venta', ['Búsqueda rápida de productos', 'Múltiples métodos de pago', 'Cálculo automático de IGV', 'Cotizaciones']],
    ['Facturación SUNAT', ['Boletas y facturas electrónicas', 'Envío automático a SUNAT y CDR', 'Notas de crédito y anulaciones', 'Consulta RUC/DNI integrada']],
    ['Inventario', ['Stock en tiempo real', 'Alertas de stock bajo', 'Categorías e imágenes', 'Importación desde Excel']],
    ['Caja', ['Apertura y cierre de turno', 'Arqueo de caja detallado', 'Registro de gastos', 'Historial de sesiones']],
    ['Reportes', ['Dashboard con métricas clave', 'Ventas por método de pago', 'Historial de transacciones', 'Exportación a Excel']],
    ['Clientes', ['Base de datos de clientes', 'Historial de compras', 'Datos tributarios', 'Kardex por producto']],
    ['Seguridad', ['Roles: admin, cajero, mozo y cocina', 'Contraseñas encriptadas', 'Registro de actividad (logs)', 'Control por usuario']],
    ['Equipos', ['PC, tablet o celular, desde el navegador', 'Ticketeras térmicas de 80 mm', 'Lectores de código de barras', 'Funciona sin internet, en la red del local']],
];

// Los planes van por tamaño del negocio, no por rubro: todos traen los módulos del rubro
// (ver src/data/rubros.ts). Mesas, comandas y cocina se incluyen desde el plan Negocio.
export const plans: Plan[] = [
    {
        name: 'Emprendedor', price: 49, per: 'por local', extraBranchDiscount: 0.3,
        desc: 'Para vender en mostrador, sin facturación electrónica.',
        items: ['Usuarios ilimitados', 'Módulos de tu rubro', 'Ventas, inventario y reportes', 'Clientes y sesiones de caja', 'Configuración de ticketera', 'Soporte por correo'],
        ideal: 'Negocios que empiezan: bodegas, tiendas de barrio y food trucks.',
    },
    {
        name: 'Negocio', price: 89, per: 'por local', extraBranchDiscount: 0.3, featured: true,
        desc: 'Facturación SUNAT incluida, para cualquier rubro.',
        items: ['Todo lo del plan Emprendedor', 'Boletas, facturas y notas de crédito', 'Envío automático a SUNAT + CDR', 'Consulta RUC/DNI integrada', 'Restaurantes: mesas, comandas, cocina y hasta 3 mozos', 'Soporte prioritario por WhatsApp'],
        ideal: 'Restaurantes, cafeterías, ferreterías, boticas, mayoristas y tiendas que emiten comprobantes.',
    },
    {
        name: 'Pro', price: 149, per: 'hasta 3 sucursales',
        desc: 'Varias sucursales en un solo sistema.',
        items: ['Todo lo del plan Negocio', 'Hasta 3 sucursales incluidas', 'Mozos ilimitados', 'Stock, cajas y series por sucursal, con traslados', 'Reportes de todas las sucursales juntas', 'Exportación a Excel', 'Asesoría técnica mensual'],
        ideal: 'Cadenas y negocios con varios locales, de cualquier rubro.',
    },
];
