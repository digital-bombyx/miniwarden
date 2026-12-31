/** @type {import('next-i18next').UserConfig} */
module.exports = {
  // Local patch: English only
  i18n: {
    defaultLocale: "en",
    locales: ["en"],
  },
  reloadOnPrerender: process.env.NODE_ENV === "development",
};
