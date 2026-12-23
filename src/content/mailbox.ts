/**
 * Messages in the Mail app's inbox. They introduce the site to the visitor.
 * Edit freely.
 */
import type { L } from "@/lib/types";

export type Message = {
  id: string;
  from: string;
  subject: L;
  preview: L;
  body: L;
  date: string;
  unread?: boolean;
  app?: "projects" | "reader";
};

const FROM = "Windows";

export const inbox: Message[] = [
  {
    id: "welcome",
    from: FROM,
    subject: { tr: "Hoş geldin!", en: "Welcome!" },
    preview: {
      tr: "Bu bilgisayar tarayıcıda çalışan bir Windows 8.1…",
      en: "This PC is Windows 8.1 running in your browser…",
    },
    body: {
      tr: "Merhaba,\n\nBu bilgisayar tarayıcıda çalışan bir Windows 8.1. Başlangıç ekranındaki kutucuklar gerçek uygulamaları açıyor: Hava Durumu, Haberler, Finans, Haritalar, masaüstü programları ve daha fazlası.\n\nSağ üst köşeye gidersen charm çubuğu açılır: oradan arayabilir, renkleri değiştirebilir ya da bilgisayarı kapatabilirsin.\n\nİyi gezintiler!",
      en: "Hi,\n\nThis PC is Windows 8.1 running in your browser. The tiles on the Start screen open real apps: Weather, News, Finance, Maps, desktop programs and more.\n\nMove to the top-right corner to open the charms bar: search, change the colors or shut the PC down from there.\n\nEnjoy the tour!",
    },
    date: "2026-10-01",
    unread: true,
  },
  {
    id: "projects",
    from: FROM,
    subject: { tr: "Projeler uygulaması", en: "The Projects app" },
    preview: {
      tr: "Blog, konsol vitrini ve şu an içinde olduğun Metro ekranı…",
      en: "The blog, the console showcase and the Metro screen you're in…",
    },
    body: {
      tr: "Projeler uygulamasında bir blog, projeleri bir konsol ana ekranında sergileyen vitrin ve şu an içinde olduğun Metro Başlangıç ekranı var.\n\nHepsinin ayrıntıları ve bağlantıları orada.",
      en: "The Projects app has a blog, a showcase that presents projects on a console home screen, and the Metro Start screen you're in right now.\n\nDetails and links are in there.",
    },
    date: "2026-09-29",
    unread: true,
    app: "projects",
  },
  {
    id: "writing",
    from: FROM,
    subject: { tr: "Yeni yazılar ve eğitimler", en: "New posts and tutorials" },
    preview: {
      tr: "React Three Fiber, hareket ve Web Audio üzerine…",
      en: "On React Three Fiber, motion and Web Audio…",
    },
    body: {
      tr: "Okuyucu uygulamasında yazılar, eğitim serileri ve konuşmalar var. En yenisi Web Audio ile dosya kullanmadan arayüz sesleri üretmek üzerine.",
      en: "The Reader app has posts, tutorial series and talks. The newest one is about making UI sounds with Web Audio, without any audio files.",
    },
    date: "2026-09-25",
    app: "reader",
  },
];
