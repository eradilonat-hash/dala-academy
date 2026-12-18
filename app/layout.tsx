import "@fontsource-variable/noto-sans";
import "@fontsource-variable/noto-serif";
import "@fontsource-variable/noto-serif/wght-italic.css";
import "./style.css";
import { MedalNotice } from "@/ui/medals";
import { Provider } from "@/lib/store";
import { Header, Footer } from "@/ui/base";
export const metadata = {
  title: "Dala Academy — Қазақстан тарихы",
  description:
    "Ұлы дала тарихына саяхатыңды баста. 5–11-сынып оқушыларына арналған сабақтар, карталар мен ойындар.",
};
export default function Root({ children }: { children: React.ReactNode }) {
  return (
    <html lang="kk">
      <body>
        <Provider>
          <Header />
          <MedalNotice />
          {children}
          <Footer />
        </Provider>
      </body>
    </html>
  );
}
