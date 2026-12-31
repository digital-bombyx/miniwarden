import { useState, useEffect, ReactElement, useMemo } from "react";
import { AccountSettings } from "@linkwarden/types/global";
import { toast } from "react-hot-toast";
import SettingsLayout from "@/layouts/SettingsLayout";
import TextInput from "@/components/TextInput";
import React from "react";
import Link from "next/link";
import EmailChangeVerificationModal from "@/components/ModalContent/EmailChangeVerificationModal";
import { Button } from "@/components/ui/button";
import { useTranslation } from "next-i18next";
import getServerSideProps from "@/lib/client/getServerSideProps";
import { useUpdateUser, useUser } from "@linkwarden/router/user";
import { z } from "zod";
import ImportDropdown from "@/components/ImportDropdown";
import { useConfig } from "@linkwarden/router/config";
import { Separator } from "@/components/ui/separator";
import { NextPageWithLayout } from "../_app";

const Page: NextPageWithLayout = () => {
  const [emailChangeVerificationModal, setEmailChangeVerificationModal] =
    useState(false);
  const [submitLoader, setSubmitLoader] = useState(false);
  const { data: account } = useUser();
  const updateUser = useUpdateUser();
  const [user, setUser] = useState<any>(
    account?.id
      ? account
      : ({
          // @ts-ignore
          id: null,
          name: "",
          username: "",
          email: "",
          emailVerified: null,
          password: undefined,
          image: "",
          // @ts-ignore
          createdAt: null,
        } as unknown as AccountSettings)
  );

  const { data: config } = useConfig();

  const { t } = useTranslation();

  useEffect(() => {
    if (!account?.id) return;

    setUser({
      ...account,
    });
  }, [account]);

  const submit = async (password?: string) => {
    if (!account?.id || !hasAccountChanges) return;

    if (!/^[a-z0-9_-]{3,50}$/.test(user.username || "")) {
      return toast.error(t("username_invalid_guide"));
    }

    const emailSchema = z.string().trim().email().toLowerCase();
    const emailValidation = emailSchema.safeParse(user.email || "");
    if (config?.EMAIL_PROVIDER && !emailValidation.success) {
      return toast.error(t("email_invalid"));
    }

    setSubmitLoader(true);

    const load = toast.loading(t("applying_settings"));

    await updateUser.mutateAsync(
      {
        id: account.id,
        name: user.name,
        username: user.username,
        email: user.email,
        image: user.image,
        isPrivate: user.isPrivate,
        password: password ? password : undefined,
      },
      {
        onSettled: (data, error) => {
          setSubmitLoader(false);
          toast.dismiss(load);

          if (error) {
            toast.error(error.message);
          } else {
            if (data.response.email !== user.email) {
              toast.success(t("email_change_request"));
              setEmailChangeVerificationModal(false);
            }

            toast.success(t("settings_applied"));
          }
        },
      }
    );
  };

  const stringToArray = (str: string) => {
    return str?.replace(/\s+/g, "").split(",");
  };

  const normalizeUserList = (list: string[] = []) =>
    list
      .map((value) => value.trim())
      .filter(Boolean)
      .sort();

  const hasAccountChanges = useMemo(() => {
    if (!account?.id) return false;

    return (
      (user.name || "") !== (account.name || "") ||
      (user.username || "") !== (account.username || "") ||
      (user.email || "") !== (account.email || "")
    );
  }, [account, user]);

  return (
    <>
      <div className="flex items-center gap-2">
        <i className="bi-person text-primary text-2xl"></i>
        <p className="capitalize text-3xl font-thin inline">
          {t("accountSettings")}
        </p>
      </div>

      <Separator className="my-3" />

      <div className="flex flex-col gap-5">
        <div className="grid sm:grid-cols-2 gap-3 auto-rows-auto max-w-screen-lg">
          <div className="flex flex-col gap-3">
            <div>
              <p className="mb-2">{t("display_name")}</p>
              <TextInput
                value={user.name || ""}
                className="bg-base-200"
                onChange={(e) => setUser({ ...user, name: e.target.value })}
              />
            </div>
            <div>
              <p className="mb-2">{t("username")}</p>
              <TextInput
                value={user.username || ""}
                className="bg-base-200"
                onChange={(e) => setUser({ ...user, username: e.target.value })}
              />
            </div>
            {config?.EMAIL_PROVIDER && (
              <div>
                <p className="mb-2">{t("email")}</p>
                <TextInput
                  value={user.email || ""}
                  type="email"
                  className="bg-base-200"
                  onChange={(e) => setUser({ ...user, email: e.target.value })}
                />
              </div>
            )}
          </div>
        </div>

        <Button
          variant="primary"
          onClick={() => {
            if (account?.email !== user.email) {
              setEmailChangeVerificationModal(true);
            } else {
              submit();
            }
          }}
          disabled={submitLoader || !hasAccountChanges}
          className="w-full sm:w-fit"
        >
          {t("save_changes")}
        </Button>

        <div>
          <div className="flex items-center gap-2">
            <i className="bi-arrow-down-up text-primary text-2xl"></i>
            <p className="capitalize text-3xl font-thin inline">
              {t("import_export")}
            </p>
          </div>

          <Separator className="my-3" />

          <div className="flex gap-3 flex-col">
            <div>
              <p className="mb-2">{t("import_data")}</p>
              <ImportDropdown />
            </div>

            <div>
              <p className="mb-2">{t("download_data")}</p>
              <Link className="w-fit" href="/api/v1/migration">
                <div className="select-none relative duration-200 rounded-lg text-sm text-center w-fit flex justify-center items-center gap-2 disabled:pointer-events-none disabled:opacity-50 bg-neutral-content text-base-content hover:bg-neutral-content/80 border border-neutral/30 h-10 px-4 py-2">
                  <i className="bi-cloud-download text-xl duration-100"></i>
                  <p>{t("export_data")}</p>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {emailChangeVerificationModal && (
        <EmailChangeVerificationModal
          onClose={() => setEmailChangeVerificationModal(false)}
          onSubmit={submit}
          oldEmail={account?.email || ""}
          newEmail={user.email || ""}
        />
      )}
    </>
  );
};

Page.getLayout = function getLayout(page: ReactElement<any>) {
  return <SettingsLayout>{page}</SettingsLayout>;
};

export default Page;

export { getServerSideProps };
