import { AcademyCapsuleId } from "@/app/types/ecodohmi";

export interface AcademyCapsule {
  id: AcademyCapsuleId;
  number: 1 | 2 | 3 | 4;
  title: string;
  readTime: string;
  summary: string;
  steps: [string, string, string];
  youtubeShortsUrl: string;
}

/**
 * 4 cápsulas iniciales livianas para redes 3G en El Alto (solo texto claro de 3 pasos
 * + enlace externo opcional a YouTube Shorts; cero videos alojados en Supabase).
 */
export const ACADEMY_CAPSULES: ReadonlyArray<AcademyCapsule> = [
  {
    id: "foto-luz-natural",
    number: 1,
    title: "Foto que vende con luz natural",
    readTime: "1 min de lectura",
    summary:
      "Una foto clara hace que el vecino confíe y pida rápido, sin necesidad de cámara cara.",
    steps: [
      "Acércate a la puerta o ventana de tu puesto: usa la luz del día y apaga el flash del celular.",
      "Limpia el lente con un pañito y coloca el plato o producto sobre un mantel limpio o plato claro.",
      "Toma la foto desde un poquito arriba llenando bien el cuadro; EcoDohmi la achica a menos de 40 KB para cuidar tus megas.",
    ],
    youtubeShortsUrl:
      "https://www.youtube.com/results?search_query=como+tomar+fotos+de+comida+con+celular+luz+natural+shorts",
  },
  {
    id: "empaque-bici",
    number: 2,
    title: "Empaque a prueba de moto eléctrica y bici",
    readTime: "1 min de lectura",
    summary:
      "Nuestros Eco-Riders usan movilidad sin emisiones (moto eléctrica o bicicleta): un buen amarre evita derrames y gana clientes fieles.",
    steps: [
      "Para sopas, api o jugos: llena el envase hasta un dedo antes del borde y pon una bolsita bien anudada debajo de la tapa.",
      "Separa lo caliente de lo frío o crocante (como llajwa, marraqueta o pastel) en bolsitas aparte para que llegue rico.",
      "Anota el nombre del vecino o los últimos 4 números del pedido en la bolsa antes de entregarlo al Eco-Rider con su PIN de retiro.",
    ],
    youtubeShortsUrl:
      "https://www.youtube.com/results?search_query=como+empacar+comida+para+delivery+sin+derrames+shorts",
  },
  {
    id: "verificar-qr",
    number: 3,
    title: "Cómo verificar pagos QR sin miedo",
    readTime: "1 min de lectura",
    summary:
      "El vecino hace un solo pago QR directo a tu QR personal (Productos + Envío, 0% comisión). Revisa siempre antes de despachar.",
    steps: [
      "Pide al vecino el comprobante y verifica la fecha, hora y el monto exacto en Bs recibido en tu propia aplicación.",
      "Si el pedido es Envío sin emisiones, al llegar el Eco-Rider le entregas la tarifa de envío (Bs 9, Bs 11 o Bs 12) al instante en efectivo o QR.",
      "Si el vecino eligió Recoger en tienda, valida su PIN de 4 dígitos al entregarle su pedido: cero filas y Bs 0 de costo.",
    ],
    youtubeShortsUrl:
      "https://www.youtube.com/results?search_query=como+verificar+pago+qr+bolivia+seguro+shorts",
  },
  {
    id: "estados-whatsapp",
    number: 4,
    title: "Usa tus Estados de WhatsApp como vitrina",
    readTime: "1 min de lectura",
    summary:
      "Tus vecinos miran sus Estados antes del desayuno y el almuerzo. Comparte tu enlace todos los días.",
    steps: [
      "En tu pestaña Mi Tienda, toca el botón «Compartir mi tienda por WhatsApp» apenas abras tu puesto.",
      "Sube una foto del plato del día o pan recién salido a tu Estado a las 08:00 y a las 11:30 con tu enlace de tienda.",
      "Invita a tus clientes a pedir para recoger sin fila (Bs 0) o con envío sin emisiones en moto eléctrica o bicicleta.",
    ],
    youtubeShortsUrl:
      "https://www.youtube.com/results?search_query=como+vender+mas+con+estados+de+whatsapp+negocio+local+shorts",
  },
];
