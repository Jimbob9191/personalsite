import type { Metadata } from "next";
import Gallery from "@/components/photos/Gallery";
import { photos } from "@/lib/site";
import styles from "./page.module.css";

export const metadata: Metadata = { title: "Photos" };

export default function Photos() {
  return (
    <main id="main" className="page page-wide">
      <header className={styles.head}>
        <h1 className={styles.title}>Photos</h1>
        <p className="label">{photos.length} photos</p>
      </header>
      <Gallery photos={photos} />
    </main>
  );
}
