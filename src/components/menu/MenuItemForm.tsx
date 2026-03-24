"use client";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { useCreateMenuItem, useUpdateMenuItem } from "@/hooks/useMenu";
import { Category, MenuItem } from "@/types";

const schema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
  price: z.number().min(0.01, "Price must be greater than 0"),
  category: z.number().min(1, "Category is required"),
  preparation_time: z.number().min(1),
  is_available: z.boolean(),
});

type MenuFormData = z.infer<typeof schema>;

interface Props {
  item?: MenuItem | null;
  categories: Category[];
  onSuccess: () => void;
}

export default function MenuItemForm({ item, categories, onSuccess }: Props) {
  const { mutate: create, isPending: creating } = useCreateMenuItem();
  const { mutate: update, isPending: updating } = useUpdateMenuItem();

  const { register, handleSubmit, setValue, formState: { errors } } = useForm<MenuFormData>({
    resolver: zodResolver(schema),
    defaultValues: item
      ? {
          name: item.name,
          description: item.description,
          price: item.price,
          category: item.category.id,
          preparation_time: item.preparation_time,
          is_available: item.is_available,
        }
      : { is_available: true, preparation_time: 15 },
  });

  const onSubmit = (data: MenuFormData) => {
    const payload = new FormData();
    Object.entries(data).forEach(([k, v]) => payload.append(k, String(v)));

    if (item) {
      update(
        { id: item.id, formData: payload },
        {
          onSuccess: () => { toast.success("Item updated"); onSuccess(); },
          onError: () => toast.error("Failed to update item"),
        }
      );
    } else {
      create(payload, {
        onSuccess: () => { toast.success("Item created"); onSuccess(); },
        onError: () => toast.error("Failed to create item"),
      });
    }
  };

  const isLoading = creating || updating;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-1">
        <Label>Name</Label>
        <Input placeholder="e.g. Grilled Chicken" {...register("name")} />
        {errors.name && <p className="text-xs text-red-500">{errors.name.message}</p>}
      </div>

      <div className="space-y-1">
        <Label>Description</Label>
        <Input placeholder="Short description..." {...register("description")} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <Label>Price ($)</Label>
          <Input type="number" step="0.01" placeholder="0.00" {...register("price", { valueAsNumber: true })} />
          {errors.price && <p className="text-xs text-red-500">{errors.price.message}</p>}
        </div>
        <div className="space-y-1">
          <Label>Prep Time (min)</Label>
          <Input type="number" placeholder="15" {...register("preparation_time", { valueAsNumber: true })} />
        </div>
      </div>

      <div className="space-y-1">
        <Label>Category</Label>
        <Select
          defaultValue={item?.category.id?.toString()}
          onValueChange={(val: string | null) => val && setValue("category", Number(val))}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select category" />
          </SelectTrigger>
          <SelectContent>
            {categories.map((cat) => (
              <SelectItem key={cat.id} value={cat.id.toString()}>{cat.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.category && <p className="text-xs text-red-500">{errors.category.message}</p>}
      </div>

      <div className="flex items-center gap-2">
        <input type="checkbox" id="is_available" {...register("is_available")} className="h-4 w-4" />
        <Label htmlFor="is_available">Available for ordering</Label>
      </div>

      <Button type="submit" className="w-full bg-orange-500 hover:bg-orange-600" disabled={isLoading}>
        {isLoading ? "Saving..." : item ? "Update Item" : "Create Item"}
      </Button>
    </form>
  );
}
