import { useTranslations } from "next-intl"

const LanguageOption = ({ value, emoji }) => {
  const t = useTranslations();

  return (
    <option value={value}>
      {emoji}
      {t(`languageSelector.${value}`)}
    </option>
  );
};

export default LanguageOption;
