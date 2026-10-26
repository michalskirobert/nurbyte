import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import NurByteLogo from "@/components/NurByteLogo";
import NotFoundLady from "./NotFoundLady";
import styles from "./NotFound.module.scss";

const NotFound = () => (
  <main id="main-content" tabIndex={-1} className={styles.scene}>
    <div className={styles.shade} aria-hidden="true" />
    <div className={styles.scanlines} aria-hidden="true" />
    <header className={styles.brand}>
      <Link href="/" aria-label="NurByte home">
        <NurByteLogo priority />
      </Link>
    </header>
    <section className={styles.panel} aria-labelledby="not-found-title">
      <p className={styles.kicker}>ERROR // ROUTE NOT FOUND</p>
      <div className={styles.heroRow}>
        <h1 id="not-found-title">
          <span>4</span>0<span>4</span>
        </h1>
        <NotFoundLady />
      </div>
      <h2>
        LOST IN THE <em>ARCHIPELAGO.</em>
      </h2>
      <p className={styles.copy}>
        This route drifted off the map. The signal is gone, but the base camp is
        still online.
      </p>
      <div className={styles.terminal} aria-hidden="true">
        <div className={styles.bar}>
          <i />
          <i />
          <i />
          <span>nurbyte@dev: ~. zsh</span>
        </div>
        <code>
          {
            "nurbyte@dev:~$ locate route\n✗ route_not_found\n✓ fallback available"
          }
        </code>
      </div>
      <Link href="/" className={styles.home}>
        <ArrowLeft aria-hidden="true" /> RETURN HOME
      </Link>
    </section>
  </main>
);

export default NotFound;
