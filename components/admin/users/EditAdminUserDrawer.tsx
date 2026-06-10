"use client";

import { SlideDialog } from "@/components/common/SideDialog";
import FormInput from "@/components/common/form/FormInput";
import FormToggle from "@/components/common/form/FormToggle";
import { useToast } from "@/components/common/toast/useToast";
import { Button } from "@/components/ui/button";
import {
  ME_QUERY_KEY,
  useAuth,
  useHasPermission,
} from "@/contexts/AuthContext";
import { listRoles } from "@/lib/api/roles";
import { getUser, updateUser } from "@/lib/api/users";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import AssignRolesSection from "./AssignRolesSection";

interface EditAdminUserDrawerProps {
  isOpen: boolean;
  userId: string | null;
  onClose: () => void;
}

interface UserFormValues {
  firstName: string;
  lastName: string;
  isActive: boolean;
}

const FORM_ID = "edit-admin-user-form";

export default function EditAdminUserDrawer({
  isOpen,
  userId,
  onClose,
}: EditAdminUserDrawerProps) {
  const queryClient = useQueryClient();
  const { toastError, toastSuccess } = useToast();
  const { user: currentUser } = useAuth();
  const canEdit = useHasPermission("Users.Edit");
  const canAssignRoles = useHasPermission("Users.AssignRoles");

  const { data: user, isLoading } = useQuery({
    queryKey: ["user", userId],
    queryFn: () => getUser(userId as string),
    enabled: isOpen && !!userId,
  });

  const { data: roles = [] } = useQuery({
    queryKey: ["roles"],
    queryFn: listRoles,
    enabled: isOpen && canAssignRoles,
  });

  const { control, handleSubmit, reset } = useForm<UserFormValues>({
    defaultValues: { firstName: "", lastName: "", isActive: true },
  });

  useEffect(() => {
    if (user) {
      reset({
        firstName: user.firstName ?? "",
        lastName: user.lastName ?? "",
        isActive: user.isActive,
      });
    }
  }, [user, reset]);

  const mutation = useMutation({
    mutationFn: (values: UserFormValues) =>
      updateUser(user!.id, {
        firstName: values.firstName.trim() || null,
        lastName: values.lastName.trim() || null,
        isActive: values.isActive,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user", userId] });
      queryClient.invalidateQueries({ queryKey: ["users"] });
      if (currentUser?.id === userId)
        queryClient.invalidateQueries({ queryKey: ME_QUERY_KEY });
      toastSuccess("User updated");
      onClose();
    },
    onError: (error) => toastError(error, "Failed to update user"),
  });

  return (
    <SlideDialog
      isOpen={isOpen}
      onClose={onClose}
      title="Edit User"
      width="max-w-xl"
      footerActions={
        <>
          <Button variant="outline" type="button" onClick={onClose}>
            Cancel
          </Button>
          {canEdit && (
            <Button
              variant="default"
              type="submit"
              form={FORM_ID}
              disabled={mutation.isPending || isLoading}
            >
              {mutation.isPending ? "Saving…" : "Save"}
            </Button>
          )}
        </>
      }
    >
      {isLoading || !user ? (
        <div className="flex h-40 items-center justify-center">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-dims-primary border-t-transparent" />
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-1">
            <span className="text-sm font-medium text-gray-700">Email</span>
            <span className="text-sm text-gray-900">{user.email}</span>
          </div>

          <form
            id={FORM_ID}
            onSubmit={handleSubmit((v) => mutation.mutate(v))}
            className="flex flex-col gap-5"
          >
            <Controller
              name="firstName"
              control={control}
              render={({ field }) => (
                <FormInput
                  {...field}
                  label="First Name"
                  placeholder="First Name"
                  disabled={!canEdit}
                />
              )}
            />
            <Controller
              name="lastName"
              control={control}
              render={({ field }) => (
                <FormInput
                  {...field}
                  label="Last Name"
                  placeholder="Last Name"
                  disabled={!canEdit}
                />
              )}
            />
            <Controller
              name="isActive"
              control={control}
              render={({ field }) => (
                <FormToggle
                  label="Account Status"
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  disabled={!canEdit}
                />
              )}
            />
          </form>

          {canAssignRoles && (
            <div className="border-t border-gray-100 pt-6">
              <AssignRolesSection
                user={user}
                allRoles={roles}
                isSelf={currentUser?.id === user.id}
              />
            </div>
          )}
        </div>
      )}
    </SlideDialog>
  );
}
