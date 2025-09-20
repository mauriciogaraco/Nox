import { Input } from "@/components/ui/input";
import { InputNumber } from "@/components/ui/InputNumber";
import { Button } from "@/components/ui/button";
import { LuImagePlus } from "react-icons/lu";
import { ModalImages } from "@/components/atoms/admin/ModalImages";

interface Props {
  showImages: boolean;
  isEditing: boolean;
  form: {
    name: string;
    description: string;
    extraPrice: number;
    imageUrl: string;
  };
  setForm: (f: Props["form"]) => void;
  onSubmit: () => void;
  isBusy: boolean;
  images: Array<{ url: string }>;
  isLoadingImages: boolean;
  isImageSelectorOpen: boolean;
  setIsImageSelectorOpen: (v: boolean) => void;
}

export default function OptionValueForm({
  showImages,
  isEditing,
  form,
  setForm,
  onSubmit,
  isBusy,
  images,
  isLoadingImages,
  isImageSelectorOpen,
  setIsImageSelectorOpen,
}: Props) {
  return (
    <>
      <div className="space-y-3 mt-2">
        <div className="flex flex-row space-x-4">
          <Input
            placeholder={isEditing ? "Edit name" : "New value name"}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <InputNumber
            variant="price"
            placeholder="Extra price"
            value={form.extraPrice}
            onChange={(val) => setForm({ ...form, extraPrice: val })}
          />
        </div>

        <Input
          placeholder="Description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
        />

        {showImages && (
          <div className="flex flex-row space-x-4">
            <Input
              placeholder="Thumbnail URL"
              value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
            />
            <Button
              type="button"
              variant="outline"
              className="flex items-center justify-center w-20 text-gray-900 hover:text-grape-800"
              onClick={() => setIsImageSelectorOpen(true)}
            >
              <LuImagePlus />
            </Button>
          </div>
        )}

        <Button
          onClick={onSubmit}
          disabled={isBusy || form.name.trim().length === 0}
          className="flex items-center justify-center w-full"
        >
          {isBusy ? "Loading..." : isEditing ? "Save Value" : "Add Value"}
        </Button>
      </div>

      <ModalImages
        isOpen={isImageSelectorOpen}
        onClose={() => setIsImageSelectorOpen(false)}
        images={images.map((img, idx) => ({
          url: img.url,
          filename: img.url.split("/").pop() || `image-${idx}`,
        }))}
        loading={isLoadingImages}
        onSelect={(url) => {
          setForm({ ...form, imageUrl: url });
          setIsImageSelectorOpen(false);
        }}
      />
    </>
  );
}
