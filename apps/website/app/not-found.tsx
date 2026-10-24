import { T } from "@/components/language";
import { Button } from "@/components/ui";
export default function NotFound() {
  return (
    <section className="not-found">
      <span className="eyebrow" style={{ justifyContent: "center" }}>
        <T>{" A DIFFERENT CONNECTION "}</T>
      </span>
      <h1>
        <T>{"404"}</T>
      </h1>
      <p>
        <T>{"Halaman ini belum tersedia atau alamatnya telah berubah."}</T>
      </p>
      <Button href="/">
        <T>{"Kembali ke Beranda"}</T>
      </Button>
    </section>
  );
}
