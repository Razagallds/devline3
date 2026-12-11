/**
 * Demo gratis de Nova POS: rubros del formulario de /nova-pos#demo.
 * Son los rubros con los que el panel de Nova POS crea las cuentas demo
 * (NovaPos-Web: backend/app/features.py, BUSINESS_TYPES). Si se agrega uno allá, agrégalo aquí.
 */
export const demoRubros = {
    restaurante: 'Restaurante',
    pizzeria: 'Pizzería',
    cafeteria: 'Cafetería',
    minimarket: 'Minimarket / bodega',
    ferreteria: 'Ferretería',
    mayorista: 'Mayorista',
    botica: 'Botica / farmacia',
    tecnologia: 'Tecnología y componentes',
    otro: 'Otro rubro',
} as const;

export type DemoRubro = keyof typeof demoRubros;
