import { useI18n } from "@/i18n";
import { usePageTitle } from "@/hooks/use-site";
import { Link } from "react-router-dom";

export default function NotFound() {
  const { t } = useI18n();
  usePageTitle("Page not found");
  return (
    <div className="aurora grid min-h-screen place-items-center px-4">
      <div className="glass-strong max-w-md rounded-5xl p-10 text-center">
        <p className="text-gradient text-7xl font-semibold">404</p>
        <h1 className="mt-4 text-2xl font-semibold">{t("This road doesn't go anywhere.")}</h1>
        <p className="mt-2 text-muted-foreground">{t("The page you're looking for doesn't exist or has moved.")}</p>
        <Link to="/" className="btn-primary mt-8">{t("Back to home")}</Link>
      </div>
    </div>
  );
}
