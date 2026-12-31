import { GetServerSideProps } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";

// Local patch: English only, so there is no need to load the user from the
// database on every page view just to learn their language
const getServerSideProps: GetServerSideProps = async () => ({
  props: {
    ...(await serverSideTranslations("en", ["common"])),
  },
});

export default getServerSideProps;
