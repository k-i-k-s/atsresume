import LanguageOption from "../ui/LanguageOption";
import LanguageSelect from "../ui/LanguageSelect";
import { useLocale, useTranslations } from "next-intl";
import { useRouter, usePathname } from "../../../../../i18n/navigation";
import useResumeStore from "../../../../../store/useResumeStore";

const LanguageSelector = () => {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const t = useTranslations("languageSelector");
  const resetResumeData = useResumeStore((s) => s.resetResumeData);

  const locales = [
    { code: "en", emoji: "🇺🇸" },
    { code: "fr", emoji: "🇫🇷" },
  ];

  const handleLanguageChange = (e) => {
    // The warning below the selector promises a data reset — honor it.
    resetResumeData(e.target.value);
    router.replace(pathname, { locale: e.target.value });
  };

  return (
    <div className="flex flex-col gap-1 mb-4 justify-center items-center">
      <div className="inline-flex flex-row items-center gap-2">
        <LanguageSelect value={locale} onChange={handleLanguageChange}>
          {locales.map((loc) => (
            <LanguageOption key={loc.code} value={loc.code} emoji={loc.emoji} selected={loc.code === locale} />
          ))}
        </LanguageSelect>
      </div>

      {/* Display a message to warn that changing locale will replace resume data */}
      <p className="sub-content max-w-48 text-center opacity-75" style={{color:'var(--input-title-color)'}}>{t("warning")}</p>
    </div>
  );
};

export default LanguageSelector;
