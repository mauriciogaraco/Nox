/* eslint-disable @typescript-eslint/ban-ts-comment */

import React, { useState, useEffect } from "react";
import { PlusIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { IoMdClose, IoMdCreate } from "react-icons/io";
import {
  useGetOptionGroupsQuery,
  useCreateOptionGroupMutation,
  useUpdateOptionGroupMutation,
  useDeleteOptionGroupMutation,
} from "@/store/features/api/optionGroupApi";
import { toast } from "@/hooks/use-toast";

import ConfirmDialog from "@/components/atoms/admin/ConfirmModal";
import { DataError } from "@/components/atoms/DataError";
import { InputNumber } from "@/components/ui/InputNumber";
import { useGetCategoriesAvailableQuery } from "@/store/features/api/categoriesApi";
import { Dropdown } from "@/components/atoms/DropDown";
import { apiSlice } from "@/store/features/api/apiSlice";
import { useDispatch } from "react-redux";
import { Controller, useForm } from "react-hook-form";

export interface OptionGroup {
  showImages?: boolean;
  id: string;
  name: string;
  required: boolean;
  minSelectable: number;
  maxSelectable: number;
  categoryId?: string;
  optionGroupIdToClone?: string;
}
type FormValues = {
  name: string;
  selectionTitle?: string;
  required: boolean;
  showImages: boolean;
  minSelectable: number;
  maxSelectable: number;
  categoryId: string | null;
  optionGroupIdToClone: string | null;
};

interface Props {
  onSelect: (group: OptionGroup) => void;
  selectedId?: string;
}

export default function OptionGroupsPanel({ onSelect, selectedId }: Props) {
  const { data: groups = [], isLoading, error } = useGetOptionGroupsQuery();
  const [createGroup, { isLoading: isCreateing }] =
    useCreateOptionGroupMutation();
  const [updateGroup, { isLoading: isUpdating }] =
    useUpdateOptionGroupMutation();
  const [deleteGroup, { isLoading: isDeleting }] =
    useDeleteOptionGroupMutation();

  const { data: categories = [] } = useGetCategoriesAvailableQuery();
  const { data: optionsData = [] } = useGetOptionGroupsQuery();

  const [groupToDelete, setGroupToDelete] = useState<OptionGroup | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);

  const {
    control,
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { isDirty, isSubmitting },
  } = useForm<FormValues>({
    defaultValues: {
      name: "",
      selectionTitle: "",
      required: true,
      showImages: false,
      minSelectable: 2,
      maxSelectable: 3,
      categoryId: null,
      optionGroupIdToClone: null,
    },
    mode: "onChange",
  });
  const nameValue = watch("name")?.trim() || "";
  const dispatch = useDispatch();
  useEffect(() => {
    if (!editingId) return;
    const g = groups.find((x) => x.id === editingId);
    if (g) {
      reset({
        name: g.name,
        selectionTitle: g.selectionTitle ?? "",
        required: g.required,
        minSelectable: g.minSelectable,
        maxSelectable: g.maxSelectable,
        showImages: g.showImages ?? false,
        categoryId: null,
        optionGroupIdToClone: null,
      });
    }
  }, [editingId, groups, reset]);

  const onSubmit = async (values: FormValues) => {
    try {
      if (editingId) {
        await updateGroup({
          // @ts-ignore
          groupId: editingId,
          name: values.name.trim(),
          required: values.required,
          minSelectable: values.minSelectable,
          maxSelectable: values.maxSelectable,
          showImages: values.showImages,
          selectionTitle: values.selectionTitle?.trim() || "",
        }).unwrap();

        dispatch(
          apiSlice.util.invalidateTags([
            { type: "OptionGroup", id: editingId },
            { type: "OptionValue", id: `LIST-${editingId}` },
            { type: "OptionValue", id: "LIST" },
          ])
        );

        setEditingId(null);
        toast({
          className: "border-l-4 border-green-500",
          title: "✅ Success",
          description: "Your option have been edited succesfully",
        });
      } else {
        await createGroup({
          name: values.name.trim(),
          selectionTitle: values.selectionTitle?.trim() || "",
          required: values.required,
          showImages: values.showImages,
          minSelectable: values.minSelectable,
          maxSelectable: values.maxSelectable,
          categoryId: values.categoryId,
          optionGroupIdToClone: values.optionGroupIdToClone,
        }).unwrap();

        reset(); // limpia el form a defaultValues
        toast({
          className: "border-l-4 border-green-500",
          title: "✅ Success",
          description: "Your option have been created succesfully",
        });
      }
    } catch (err) {
      toast({
        className: "border-l-4 border-red-500",
        title: "❌ Error",
        description:
          err?.data?.message ||
          (editingId
            ? "Was an error to edit an option"
            : "Was an error to create an option"),
      });
    }
  };

  // Handlers
  const handleTriggerDelete = (g: OptionGroup) => {
    setGroupToDelete(g);
  };
  const saving = isSubmitting || isCreateing || isUpdating;
  const isCreateMode = !editingId;
  const disableBtn = isCreateMode
    ? nameValue.length === 0 || saving
    : !isDirty || saving;

  const handleConfirmDelete = async () => {
    if (!groupToDelete) return;
    try {
      await deleteGroup(groupToDelete.id).unwrap();
      if (selectedId === groupToDelete.id) {
        onSelect({
          id: "",
          name: "",
          required: true,
          minSelectable: 0,
          maxSelectable: 0,
          showImages: true,
        });
      }

      toast({
        className: "border-l-4 border-green-500",
        title: "✅ Success",
        description: "Your option have been deleted succesfully",
      });
    } catch (err) {
      toast({
        className: "border-l-4 border-red-500",
        title: "❌ Error",
        description: err.data.message || "Was an error to delete an option",
      });
    } finally {
      setGroupToDelete(null);
    }
  };
  const resetForm = () => {
    setEditingId(null);
    reset();
  };
  const categoryOptions = categories.map((cat) => ({
    id: cat.id,
    label: cat.name,
  }));
  const optionsDrops = optionsData.map((cat) => ({
    id: cat.id,
    label: cat.name,
  }));
  if (error)
    return <DataError title={"Error to load options"} darkTheme={true} />;

  return (
    <div className="w-1/3 bg-[#15203a] border border-sapphire-700 p-4 rounded-2xl ">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg">Option Groups</h3>
        <Button variant="ghost" size="sm" onClick={resetForm}>
          <PlusIcon className="h-4 w-4 mr-1" />
          New
        </Button>
      </div>

      <div className="space-y-2 max-h-[30vh] overflow-y-auto">
        {isLoading
          ? Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="flex justify-between items-center p-2 rounded bg-gray-700 animate-pulse"
              >
                {/* Texto principal */}
                <div className="space-y-1 flex-1">
                  <div className="h-4 w-3/5 bg-gray-600 rounded" />
                  <div className="h-3 w-1/2 bg-gray-600 rounded" />
                </div>
                {/* Iconos de acción */}
                <div className="flex items-center gap-2">
                  <div className="h-4 w-4 bg-gray-600 rounded" />
                  <div className="h-4 w-4 bg-gray-600 rounded" />
                </div>
              </div>
            ))
          : groups.map((g) => (
              <div
                key={g.id}
                className={`flex justify-between items-center mx-2 p-2 rounded cursor-pointer ${
                  g.id === selectedId
                    ? "bg-sapphire-600"
                    : "hover:bg-sapphire-950"
                }`}
                onClick={() => onSelect(g)}
              >
                <div>
                  <div className="font-medium">{g.name}</div>
                  <div className="text-xs text-gray-400">
                    required: {g.required ? "yes" : "no"}, min {g.minSelectable}
                    , max {g.maxSelectable}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <IoMdCreate
                    size={16}
                    className="text-yellow-400 hover:text-yellow-300"
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingId(g.id);
                    }}
                  />
                  <IoMdClose
                    size={16}
                    className="text-red-500 hover:text-red-400"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleTriggerDelete(g);
                    }}
                  />
                </div>
              </div>
            ))}
      </div>

      <ConfirmDialog
        open={Boolean(groupToDelete)}
        onOpenChange={(val) => {
          if (!val) setGroupToDelete(null);
        }}
        darkTheme={true}
        onConfirm={handleConfirmDelete}
        loading={isDeleting}
        title={`Delete "${groupToDelete?.name}"?`}
        description="This action cannot be undone."
      />
      <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-2">
        <div>
          <h3 className="text-white font-ArialRegular mb-1 text-sm">
            Group name
          </h3>
          <Input
            placeholder={editingId ? "Edit group name" : "New group name"}
            {...register("name", { required: true })}
          />
        </div>

        <div>
          <h3 className="text-white font-ArialRegular mb-1 text-sm">
            Selection title (Optional).This would only be the title used to
            select options in the product details.
          </h3>
          <Input
            placeholder={"Selection title"}
            {...register("selectionTitle")}
          />
        </div>

        {!editingId && (
          <div className="w-full">
            <h3 className="text-white font-ArialRegular mb-1 text-sm">
              Do you want to import the options created from a category?
              <span className="text-xs text-gray-400">(only one)</span>
            </h3>
            <Dropdown
              label={
                categoryOptions.find((o) => o.id === watch("categoryId"))
                  ?.label || "Choose category"
              }
              options={categoryOptions.map((opt) => opt.label)}
              onSelect={(label) => {
                const selected =
                  categoryOptions.find((opt) => opt.label === label) || null;
                setValue("categoryId", selected?.id ?? null, {
                  shouldDirty: true,
                  shouldValidate: true,
                });
                setValue("optionGroupIdToClone", null, {
                  shouldDirty: true,
                  shouldValidate: true,
                });
              }}
              styles="rounded-md px-3 py-1 text-base"
              borderColor="border border-sapphire-80"
              focusBorder="focus:ring-1 ring-sapphire-500"
            />
          </div>
        )}
        {!editingId && (
          <div className="w-full">
            <h3 className="text-white font-ArialRegular mb-1 text-sm">
              Or duplicate existing options{" "}
              <span className="text-xs text-gray-400">(only one)</span>
            </h3>

            <Dropdown
              label={
                optionsDrops.find((o) => o.id === watch("optionGroupIdToClone"))
                  ?.label || "Choose options"
              }
              options={optionsDrops.map((opt) => opt.label)}
              onSelect={(label) => {
                const selected =
                  optionsDrops.find((opt) => opt.label === label) || null;
                setValue("optionGroupIdToClone", selected?.id ?? null, {
                  shouldDirty: true,
                  shouldValidate: true,
                });
                setValue("categoryId", null, {
                  shouldDirty: true,
                  shouldValidate: true,
                });
              }}
              styles="rounded-md px-3 py-1 text-base"
              borderColor="border border-sapphire-80"
              focusBorder="focus:ring-1 ring-sapphire-500"
            />
          </div>
        )}
        <div className="flex items-center space-x-2">
          <Controller
            name="required"
            control={control}
            render={({ field }) => (
              <Switch
                className="!bg-gray-800 data-[state=checked]:!bg-sapphire-600"
                checked={!!field.value}
                onCheckedChange={field.onChange}
              />
            )}
          />
          <span className="text-sm">Required?</span>
        </div>

        <div className="flex items-center space-x-2">
          <Controller
            name="showImages"
            control={control}
            render={({ field }) => (
              <Switch
                className="!bg-gray-800 data-[state=checked]:!bg-sapphire-600"
                checked={!!field.value}
                onCheckedChange={field.onChange}
              />
            )}
          />
          <span className="text-sm">
            Show images in this option (visual only)
          </span>
        </div>

        <div className="flex gap-2">
          <div className="w-1/2">
            <h3 className="text-white font-ArialRegular mb-1 text-sm">
              Min quantity
            </h3>
            <InputNumber
              variant="integer"
              placeholder="Min"
              value={watch("minSelectable")}
              onChange={(val) =>
                setValue("minSelectable", Number(val) || 0, {
                  shouldDirty: true,
                  shouldValidate: true,
                })
              }
            />
          </div>
          <div className="w-1/2">
            <h3 className="text-white font-ArialRegular mb-1 text-sm">
              Max quantity
            </h3>
            <InputNumber
              variant="integer"
              placeholder="Max"
              value={watch("maxSelectable")}
              onChange={(val) =>
                setValue("maxSelectable", Number(val) || 0, {
                  shouldDirty: true,
                  shouldValidate: true,
                })
              }
            />
          </div>
        </div>

        <Button
          type="submit"
          disabled={disableBtn}
          className="flex items-center justify-center w-full"
        >
          <PlusIcon className="h-4 w-4 mr-1" />
          {editingId
            ? isUpdating
              ? "Loading..."
              : "Save Group"
            : isCreateing
            ? "Loading"
            : "Add Group"}
        </Button>
      </form>
    </div>
  );
}
