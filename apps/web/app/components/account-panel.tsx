import type { ReactNode } from "react";
import styles from "@/app/auth.module.css";

export function AccountPanel({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <main className={styles.viewport}>
      <section className={styles.main} aria-labelledby="account-heading">
        <h1 id="account-heading">{title}</h1>
        {children}
      </section>
    </main>
  );
}
