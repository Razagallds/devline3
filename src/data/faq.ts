/** Preguntas frecuentes. Se muestran en la portada y generan el Schema "FAQPage". */
export interface Faq {
    q: string;
    a: string;
}

export const faq: Faq[] = [
    {
        q: '¿Cuánto cuesta desarrollar un sistema o una página web?',
        a: 'Depende del alcance: número de módulos, integraciones y nivel de diseño. Como referencia, una landing page parte desde S/ 690, una web corporativa desde S/ 1,190, una tienda virtual desde S/ 1,990, un sistema a medida desde S/ 5,000 y una app móvil desde S/ 15,000. Después de una primera reunión te enviamos una propuesta con el alcance, el cronograma y el costo cerrado, sin sorpresas.',
    },
    {
        q: '¿Cuánto tiempo toma un proyecto?',
        a: 'Una web corporativa suele tomar entre 3 y 6 semanas. Un sistema a medida o una app se planifica por etapas, con entregas parciales cada dos semanas para que veas el avance desde el inicio.',
    },
    {
        q: '¿El código y el sistema son de mi propiedad?',
        a: 'Sí. Al finalizar el proyecto te entregamos el código fuente, los accesos y la documentación. Tu empresa es dueña de su software.',
    },
    {
        q: '¿Ofrecen soporte después del lanzamiento?',
        a: 'Sí. Todos los proyectos incluyen un periodo de garantía y ofrecemos planes de mantenimiento para actualizaciones, mejoras y monitoreo.',
    },
    {
        q: '¿Trabajan con empresas fuera de Lima o del Perú?',
        a: 'Sí. Trabajamos de forma remota con clientes de todo el Perú y Latinoamérica, con reuniones por videollamada y seguimiento constante.',
    },
    {
        q: '¿Pueden integrar facturación electrónica SUNAT?',
        a: 'Sí. Integramos boletas, facturas y notas de crédito electrónicas en sistemas web y de escritorio, como en nuestro punto de venta Nova POS.',
    },
];
