/* eslint-disable @typescript-eslint/ban-ts-comment */

import { useGetCategoriesAvailableQuery } from "@/store/features/api/categoriesApi";
import {
  useCreateProductMutation,
  useUpdateProductMutation,
} from "@/store/features/api/productsApi";
import { useForm } from "react-hook-form";
import { IoMdClose } from "react-icons/io";
import OptionGroupsSelector from "./OptionGroupsSelector";
import { toast } from "@/hooks/use-toast";
import { useEffect, useState } from "react";
import { ModalImages } from "@/components/atoms/admin/ModalImages";
import { useGetImagesQuery } from "@/store/features/api/uploadApi";
import { FormFieldAdmin } from "@/components/ui/formFieldAdmin";
import { RHFNumberField } from "@/components/admin/form/RHFNumberField";
import { RHFTextAreaField } from "@/components/admin/form/RHFTextAreaField";
import { RHFSwitchField } from "@/components/admin/form/RHFSwitchField";
import { LabeledSwitch } from "@/components/admin/form/LabeledSwitch";
import { ProductSend, Product } from "./types/products";
import { RHFImageUrlWithPicker } from "@/components/admin/form/RHFImageUrlWithPicker";
import { RHFCategorySelect } from "@/components/admin/form/RHFCategorySelect";

interface AddProductsFormProps {
  onClose: () => void;
  onSave: (product: Product) => void;
  product?: Product;
}

export default function AddProductsForm({
  onClose,
  product,
}: AddProductsFormProps) {
  const {
    register,
    handleSubmit,
    setValue,
    control,
    watch,
    reset,
    formState: { errors },
  } = useForm<ProductSend>({
    defaultValues: {
      name: product?.name ?? "",
      description: product?.description ?? "",
      price: product?.price ?? 0,
      salePrice: product?.salePrice,
      //@ts-ignore
      category: product?.category.name ?? "",
      imageLeftUrl: product?.imageLeft?.url ?? "",
      options: product?.options?.map((o) => o.groupId) ?? [],
      isOptionItem: product?.isOptionItem ?? false,
      packOptionSurcharge: product?.packOptionSurcharge ?? 0,
      packMaxItems: product?.packMaxItems ?? undefined,
      sortOrder: product?.sortOrder ?? 1,
      // ✅ NEW
      hasSpecifications: product?.hasSpecifications ?? false,
      specificationsTitle: product?.specificationsTitle ?? "",
    },
  });

  const [createProduct, { isLoading: creating }] = useCreateProductMutation();
  const limit = 12;
  const [page, setpage] = useState(1);
  const {
    data,
    refetch,
    isLoading: isLoadingImages,
  } = useGetImagesQuery({ limit, page });
  const images = data?.images ?? [];
  const {
    data: categories,
    isLoading: categoriesLoading,
    isError: categoriesError,
  } = useGetCategoriesAvailableQuery();

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [selectedServerImage, setSelectedServerImage] = useState<string>("");
  const [updateProduct, { isLoading: updating }] = useUpdateProductMutation();
  const loading = creating || updating;
  const [isImageSelectorOpen, setIsImageSelectorOpen] = useState(false);

  const isOption = watch("isOptionItem");
  const packMaxItems = watch("packMaxItems");
  const hasPackMaxItems = packMaxItems !== undefined && packMaxItems !== null;
  const hasSpecifications = watch("hasSpecifications");

  useEffect(() => {
    if (isOption) setValue("packMaxItems", undefined);
  }, [isOption, setValue]);

  useEffect(() => {
    if (packMaxItems !== undefined && packMaxItems !== null) {
      setValue("isOptionItem", false);
    }
  }, [packMaxItems, setValue]);

  useEffect(() => {
    if (product) {
      reset({
        name: product.name ?? "",
        description: product.description ?? "",
        price: product.price ?? 0,
        salePrice: product.salePrice,
        //@ts-ignore
        category: product.category?.name ?? "",
        imageLeftUrl: product.imageLeft?.url ?? "",
        options: product.options?.map((o) => o.groupId) ?? [],
        isOptionItem: product.isOptionItem || false,
        packOptionSurcharge: product.packOptionSurcharge || 0,
        packMaxItems: product.packMaxItems ?? undefined,
        sortOrder: product.sortOrder || 1,
        hasSpecifications: product.hasSpecifications ?? false,
        specificationsTitle: product.specificationsTitle ?? "",
      });
    } else {
      reset({
        name: "",
        description: "",
        price: 0,
        salePrice: undefined,
        category: "",
        imageLeftUrl: "",
        options: [],
        hasSpecifications: false,
        specificationsTitle: "",
      });
    }
  }, [product, reset]);

  const onSubmit = async (data: ProductSend) => {
    if (product?.id) {
      try {
        //@ts-ignore
        await updateProduct({ id: product.id, ...data }).unwrap();
        toast({
          className:
            "bg-white text-gray-800 border border-gray-200 shadow-lg rounded-lg p-4",
          title: "✅ Success",
          description: "Save Successfully",
        });
      } catch (err) {
        toast({
          className:
            "bg-white text-gray-800 border border-gray-200 shadow-lg rounded-lg p-4",
          title: "❌ Error",
          description: err.message || "error to save product",
        });
      }
    } else {
      // MODO CREACIÓN
      try {
        //@ts-ignore
        await createProduct(data).unwrap();
        toast({
          className:
            "bg-white text-gray-800 border border-gray-200 shadow-lg rounded-lg p-4",
          title: "✅ Success",
          description: "Product created successfully",
        });
      } catch (err) {
        toast({
          className:
            "bg-white text-gray-800 border border-gray-200 shadow-lg rounded-lg p-4",
          title: "❌ Error",
          description:
            err.message || err.data.message || "error to create product",
        });
      }
    }
    onClose();
  };

  return (
    <div className="flex items-center justify-center">
      <div className="w-full max-w-md bg-[#15203a] border border-sapphire-700 rounded-3xl p-6 text-white">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-medium">
            {product ? "Edit Product" : "Add New Product"}
          </h2>
          <IoMdClose size={18} onClick={onClose} className="cursor-pointer" />
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-2">
          <FormFieldAdmin
            label="Name"
            placeholder="Product name"
            register={register}
            name="name"
            errors={errors}
            required
          />

          <div className="flex flex-row w-full space-x-2">
            <RHFNumberField
              control={control}
              name="price"
              label="Regular price"
              variant="price"
              placeholder="0.00"
              rules={{ required: "The regular price is Required" }}
              errors={errors}
              className="w-1/2"
            />

            <RHFNumberField
              control={control}
              name="salePrice"
              label="Sale price"
              variant="price"
              placeholder="0.00"
              rules={{ required: "The sale price is Required" }}
              errors={errors}
              className="w-1/2"
            />
          </div>
          <div>
            <label
              htmlFor="options"
              className="block text-sm mb-1 font-ArialRegular"
            >
              Options ( optional)
            </label>
            {/* @ts-ignore */}
            <OptionGroupsSelector control={control} name="options" />
          </div>

          <RHFTextAreaField
            name="description"
            label="Description"
            register={register}
            errors={errors}
            rows={2}
            placeholder="e.g. Weight: 200g"
          />
          {/* 🆕 Usar este producto como opción (checkbox/switch) */}
          <RHFSwitchField
            control={control}
            name="isOptionItem"
            label="Use as option (for packs)"
            description="If enabled, this product can be selected inside boxes/packs."
          />

          {!isOption && (
            <div className="mt-2">
              <LabeledSwitch
                label="Enable max items for pack"
                description="Only for packs/boxes. It limits how many items the pack can contain. It does not limit how many units of this product a customer can buy."
                checked={hasPackMaxItems}
                onCheckedChange={(checked) => {
                  if (checked) {
                    setValue(
                      "packMaxItems",
                      Number.isFinite(packMaxItems as number)
                        ? packMaxItems
                        : 0,
                      { shouldValidate: true }
                    );
                  } else {
                    setValue("packMaxItems", undefined, {
                      shouldValidate: true,
                    });
                  }
                }}
              />

              {hasPackMaxItems && (
                <div className="mt-2">
                  <RHFNumberField
                    control={control}
                    name="packMaxItems"
                    label="Pack max items"
                    variant="integer"
                    placeholder="e.g. 12"
                    rules={{ min: { value: 1, message: "Must be ≥ 1" } }}
                    errors={errors}
                  />
                </div>
              )}
            </div>
          )}

          {/* 🆕 Precio para la caja (recargo) — visible solo si está habilitado */}
          {isOption && (
            <div className="mt-2">
              <RHFNumberField
                control={control}
                name="packOptionSurcharge"
                label="Pack surcharge (optional)"
                variant="price"
                placeholder="0.00"
                rules={{ min: { value: 0, message: "Must be ≥ 0" } }}
                errors={errors}
                className="mt-2"
              />
            </div>
          )}
          <RHFCategorySelect
            control={control}
            name="category"
            label="Category"
            categories={categories}
            loading={categoriesLoading}
            loadError={!!categoriesError}
            disabled={loading}
            errors={errors}
          />
          <div className="mt-2">
            <RHFNumberField
              control={control}
              name="sortOrder"
              label="Sort Order (optional)"
              variant="integer"
              placeholder="0"
              rules={{ min: { value: 0, message: "Must be ≥ 0" } }}
              errors={errors}
              className="mt-2"
            />
          </div>
          {/* ✅ Enable specifications section */}
          <RHFSwitchField
            control={control}
            name="hasSpecifications"
            label="Enable specifications section"
            description="If enabled, this product will show a specifications block in the product details."
          />

          {hasSpecifications && (
            <FormFieldAdmin
              label="Specifications title"
              placeholder="e.g. Add your specifications here"
              register={register}
              name="specificationsTitle"
              errors={errors}
              required={false}
            />
          )}

          <RHFImageUrlWithPicker
            name="imageLeftUrl"
            inputId="imageLeftUrl"
            label="Image URL"
            register={register}
            rules={{ required: "Image URL is required" }}
            errors={errors}
            onOpenPicker={() => setIsImageSelectorOpen(true)}
          />
          {/* Submit */}
          <button
            type="submit"
            className="w-full bg-sapphire-500 hover:bg-sapphire-400 font-ArialRegular text-white py-2 px-4 rounded-md transition duration-200"
          >
            {loading
              ? "...Loading"
              : product
              ? "Update Product"
              : "Create Product"}
          </button>
        </form>
        <ModalImages
          isOpen={isImageSelectorOpen}
          onClose={() => {
            setIsImageSelectorOpen(false);
            setSelectedServerImage("");
          }}
          page={page}
          onPageChange={setpage}
          onRefresh={refetch}
          totalPages={data?.paging.totalPages ?? 1}
          images={images}
          loading={isLoadingImages}
          onSelect={(url) => {
            setValue("imageLeftUrl", url, { shouldValidate: true });
            setIsImageSelectorOpen(false);
          }}
        />
      </div>
    </div>
  );
}
