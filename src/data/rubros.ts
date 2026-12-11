/**
 * Nova POS por rubro: qué módulos trae cada tipo de negocio (sección "Para tu rubro" de /nova-pos).
 * Sale de los juegos de funciones por rubro del sistema (NovaPos-Web: backend/app/features.py,
 * BUSINESS_TYPES y FEATURES). Si allá cambia lo que trae un rubro, actualízalo aquí:
 * la web no debe prometer módulos que el sistema no tiene.
 */
export interface Rubro {
    name: string;
    /** Negocios de ejemplo. */
    examples: string;
    items: string[];
}

export const rubros: Rubro[] = [
    {
        name: 'Restaurante',
        examples: 'Pollerías, cevicherías, menús y chifas',
        items: ['Salón por zonas y pedidos para llevar', 'Comandas y pantalla de cocina', 'Vista de mozo en tablet', 'Inventario, proveedores y reportes'],
    },
    {
        name: 'Pizzería',
        examples: 'Pizzerías y comida al paso',
        items: ['Todo lo de restaurante', 'Pizzas por tamaño y tipo de masa', 'Mitad y mitad: cobra la mitad más cara', 'Extras y "sin" en la comanda'],
    },
    {
        name: 'Cafetería',
        examples: 'Cafeterías, juguerías y pastelerías',
        items: ['Mesas y venta en mostrador', 'Vista de comanda con teclado', 'Inventario y reportes', 'Comprobantes por correo'],
    },
    {
        name: 'Minimarket y bodega',
        examples: 'Bodegas, minimarkets y tiendas de barrio',
        items: ['Venta rápida con lector de código de barras', 'Stock y kardex por producto', 'Compras a proveedores', 'Gastos del negocio'],
    },
    {
        name: 'Ferretería',
        examples: 'Ferreterías y materiales de construcción',
        items: ['Venta en mostrador con stock al día', 'Compras con ingreso de mercadería', 'Ventas al crédito en cuotas', 'Cuentas por cobrar por cliente'],
    },
    {
        name: 'Venta por mayor',
        examples: 'Distribuidoras y mayoristas',
        items: ['Ventas al crédito, abonos y cuotas', 'Compras y cuentas por pagar', 'Proveedores y costos', 'Facturas con consulta RUC'],
    },
    {
        name: 'Botica y farmacia',
        examples: 'Boticas y farmacias',
        items: ['No deja vender productos vencidos', 'Pide la receta para controlados', 'Registra médico, CMP y n.º de receta', 'Stock, compras y proveedores'],
    },
    {
        name: 'Tecnología',
        examples: 'Tiendas de cómputo y celulares',
        items: ['Cotizaciones en PDF que pasan a venta', 'Servicio técnico: recepción y taller', 'Entrega con cobro y garantía', 'Stock, compras y crédito'],
    },
];
