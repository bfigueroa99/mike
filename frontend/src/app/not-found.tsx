import Link from "next/link";
import { pillButtonUIClassName } from "@mike/ui";
import { t } from "@/app/lib/i18n";

export default function NotFound() {
    return (
        <div className="min-h-screen bg-white flex items-center justify-center px-4">
            <div className="text-center max-w-md">
                <h1 className="text-3xl font-eb-garamond font-light text-gray-900 mb-3">
                    {t("Page not found")}
                </h1>
                <p className="text-[0.9375rem] text-gray-500 leading-relaxed mb-8">
                    {t("The page you're looking for doesn't exist or may have been moved.")}
                </p>

                <Link
                    href="/"
                    className={pillButtonUIClassName({
                        tone: "black",
                        size: "normal",
                    })}
                >
                    {t("Go home")}
                </Link>
            </div>
        </div>
    );
}
