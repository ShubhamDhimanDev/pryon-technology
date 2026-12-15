import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";

export default function BlogLayout({ children }: LayoutProps<"/blog">) {
  return (
    <>
      <Navbar />
      <main className="pb-16">{children}</main>
      <Footer />
    </>
  );
}
