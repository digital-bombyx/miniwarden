import SettingsLayout from "@/layouts/SettingsLayout";
import { useState, useEffect, ReactElement } from "react";
import { toast } from "react-hot-toast";
import Checkbox from "@/components/Checkbox";
import useLocalSettingsStore from "@/store/localSettings";
import { useTranslation } from "next-i18next";
import getServerSideProps from "@/lib/client/getServerSideProps";
import { LinksRouteTo } from "@linkwarden/prisma/client";
import { useUpdateUser, useUser } from "@linkwarden/router/user";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { NextPageWithLayout } from "../_app";

// Local patch: only the accent color and link behaviour are left; the theme,
// AI tagging and archiving sections are gone
const Page: NextPageWithLayout = () => {
  const { t } = useTranslation();
  const { settings, updateSettings } = useLocalSettingsStore();
  const { data: account } = useUser() as any;
  const updateUser = useUpdateUser();
  const [linkSubmitLoader, setLinkSubmitLoader] = useState(false);
  const [preventDuplicateLinks, setPreventDuplicateLinks] = useState<boolean>(
    account?.preventDuplicateLinks || false
  );
  const [linksRouteTo, setLinksRouteTo] = useState(account?.linksRouteTo);

  useEffect(() => {
    if (!account?.id) return;

    setLinksRouteTo(account.linksRouteTo);
    setPreventDuplicateLinks(account.preventDuplicateLinks ?? false);
  }, [account]);

  const baseUserPayload = () => ({
    id: account?.id,
    username: account?.username,
    email: account?.email,
  });

  const hasLinkChanges =
    !!account?.id &&
    (preventDuplicateLinks !== (account.preventDuplicateLinks ?? false) ||
      linksRouteTo !== account.linksRouteTo);

  const saveLinkSection = async () => {
    if (!account?.id || !hasLinkChanges) return;

    setLinkSubmitLoader(true);
    const load = toast.loading(t("applying_settings"));

    try {
      await updateUser.mutateAsync({
        ...baseUserPayload(),
        preventDuplicateLinks,
        linksRouteTo,
      });

      toast.success(t("settings_applied"));
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLinkSubmitLoader(false);
      toast.dismiss(load);
    }
  };

  return (
    <>
      <div className="flex items-center gap-2">
        <i className="bi-palette text-primary text-2xl"></i>
        <p className="capitalize text-3xl font-thin inline">
          {t("preferences")}
        </p>
      </div>

      <Separator className="my-3" />

      <div className="flex flex-col gap-5">
        <div className="max-w-screen-sm w-full mx-auto">
          <div>
            <div className="flex gap-3 mx-auto">
              {[
                "--default",
                "--red",
                "--rose",
                "--yellow",
                "--green",
                "--orange",
                "--zinc",
              ].map((color) => (
                <div
                  key={color}
                  className="relative rounded-xl h-10 w-20 cursor-pointer"
                  style={{ backgroundColor: `oklch(var(${color}))` }}
                  onClick={() => updateSettings({ color })}
                >
                  {settings.color === color && (
                    <i className="bi-check2 text-xl text-base-100 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"></i>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div>
          <div className="flex items-center gap-2">
            <i className="bi-link-45deg text-primary text-2xl"></i>
            <p className="capitalize text-3xl font-thin inline">
              {t("link_settings")}
            </p>
          </div>

          <Separator className="my-3" />

          <div className="mb-3">
            <Checkbox
              label={t("prevent_duplicate_links")}
              state={preventDuplicateLinks}
              onClick={() => setPreventDuplicateLinks(!preventDuplicateLinks)}
            />
          </div>
          <p>{t("clicking_on_links_should")}</p>
          <div className="p-3">
            <label
              className="label cursor-pointer flex gap-2 justify-start w-fit"
              tabIndex={0}
              role="button"
            >
              <input
                type="radio"
                name="link-preference-radio"
                className="radio checked:bg-primary"
                value="Original"
                checked={linksRouteTo === LinksRouteTo.ORIGINAL}
                onChange={() => setLinksRouteTo(LinksRouteTo.ORIGINAL)}
              />
              <span className="label-text">{t("open_original_content")}</span>
            </label>

            <label
              className="label cursor-pointer flex gap-2 justify-start w-fit"
              tabIndex={0}
              role="button"
            >
              <input
                type="radio"
                name="link-preference-radio"
                className="radio checked:bg-primary"
                value="Details"
                checked={linksRouteTo === LinksRouteTo.DETAILS}
                onChange={() => setLinksRouteTo(LinksRouteTo.DETAILS)}
              />
              <span className="label-text">{t("show_link_details")}</span>
            </label>

          </div>
          <Button
            onClick={saveLinkSection}
            disabled={linkSubmitLoader || !hasLinkChanges}
            className="mt-2 w-full sm:w-fit"
            variant="primary"
          >
            {t("save_changes")}
          </Button>
        </div>
      </div>
    </>
  );
};

Page.getLayout = function getLayout(page: ReactElement<any>) {
  return <SettingsLayout>{page}</SettingsLayout>;
};

export default Page;

export { getServerSideProps };
