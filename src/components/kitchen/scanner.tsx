import { useState, useRef } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import {
  Camera,
  ScanLine,
  Sparkles,
  ArrowRight,
  LoaderCircle,
  X,
  Refrigerator,
  Leaf,
  Apple,
} from "lucide-react";
import { toast } from "sonner";
import { generateRecipes } from "@/lib/kitchen.functions";
import { Modal } from "./recipe-card";
import { useKitchen } from "./kitchen-provider";
export function Scanner({ compact = false }: { compact?: boolean }) {
  const [open, setOpen] = useState(false);
  const [ingredients, setIngredients] = useState("");
  const [photo, setPhoto] = useState("");
  const [photoName, setPhotoName] = useState("");
  const [reading, setReading] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const k = useKitchen();
  const generate = useServerFn(generateRecipes);
  const qc = useQueryClient();
  const navigate = useNavigate();
  const mutation = useMutation({
    networkMode: "always",
    mutationFn: () => {
      if (!navigator.onLine)
        throw new Error("Нет сети. Подбор рецептов работает только с интернетом.");
      return generate({ data: { ingredients, ...(photo ? { image: photo } : {}) } });
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["kitchen"] });
      setOpen(false);
      toast.success("Готово! Подобрали 10 рецептов");
      await navigate({ to: "/recipes" });
    },
    onError: (e) => toast.error(e.message),
  });
  async function readPhoto(file: File | undefined) {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast.error("Выберите фото JPEG, PNG или WebP.");
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      toast.error("Фотография слишком большая. Выберите файл до 15 МБ.");
      return;
    }
    setReading(true);
    try {
      const bitmap = await createImageBitmap(file);
      const canvas = document.createElement("canvas");
      const ratio = Math.min(1, 1280 / Math.max(bitmap.width, bitmap.height));
      canvas.width = Math.round(bitmap.width * ratio);
      canvas.height = Math.round(bitmap.height * ratio);
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Не удалось открыть фото");
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      bitmap.close();
      setPhoto(canvas.toDataURL("image/jpeg", 0.8));
      setPhotoName(file.name);
    } catch {
      toast.error("Не удалось открыть фотографию. Попробуйте другую.");
    } finally {
      setReading(false);
    }
  }
  return (
    <>
      <section className={`scan-card ${compact ? "compact" : ""}`}>
        <div className="scan-copy">
          <span className="eyebrow">
            <Sparkles size={13} /> ВАША КУХНЯ + ИИ
          </span>
          <h2>
            Что у вас
            <br />в холодильнике?
          </h2>
          <p>
            Одно фото. Десять идей.
            <br />
            Готовьте из того, что уже есть.
          </p>
          <button className="primary-button" disabled={!k.data} onClick={() => setOpen(true)}>
            <ScanLine size={17} /> Сканировать холодильник <ArrowRight size={17} />
          </button>
          <span className="scan-note">Или просто введите продукты</span>
        </div>
        <div className="fridge-art" aria-hidden="true">
          <span className="art-sparkle">✧</span>
          <div className="fridge-body">
            <div className="fridge-top">
              <i />
            </div>
            <div className="fridge-bottom">
              <i />
              <Leaf size={31} strokeWidth={1.2} />
              <Apple size={26} strokeWidth={1.2} />
            </div>
          </div>
          <span className="art-label">
            <Refrigerator size={13} /> Уже всё есть
          </span>
        </div>
      </section>
      <Modal
        open={open}
        onOpenChange={(v) => {
          if (!mutation.isPending) setOpen(v);
        }}
        title="Заглянем в холодильник"
        description="Сфотографируйте продукты или перечислите их. ИИ предложит 10 рецептов на одну порцию."
      >
        <input
          ref={input}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          capture="environment"
          className="sr-only"
          aria-label="Фотография холодильника"
          onChange={(e) => void readPhoto(e.target.files?.[0])}
          disabled={mutation.isPending}
        />
        {photo ? (
          <div className="scan-preview">
            <img src={photo} alt="Выбранная фотография холодильника" width={400} height={240} />
            <span>{photoName}</span>
            <button
              className="icon-button"
              aria-label="Удалить фотографию"
              disabled={mutation.isPending}
              onClick={() => {
                setPhoto("");
                setPhotoName("");
                if (input.current) input.current.value = "";
              }}
            >
              <X size={18} />
            </button>
          </div>
        ) : (
          <button
            className="upload-zone"
            onClick={() => input.current?.click()}
            disabled={mutation.isPending || reading}
          >
            <Camera size={30} strokeWidth={1.3} />
            <strong>{reading ? "Открываем фотографию…" : "Сделать или выбрать фото"}</strong>
            <span>JPEG, PNG или WebP · до 15 МБ</span>
          </button>
        )}
        <div className="divider-label">или введите продукты</div>
        <label className="field-label" htmlFor="ingredients">
          Что есть под рукой?
        </label>
        <textarea
          id="ingredients"
          placeholder="Например: яйца, помидоры, сыр, молоко…"
          value={ingredients}
          maxLength={2000}
          onChange={(e) => setIngredients(e.target.value)}
          disabled={mutation.isPending}
          rows={3}
        />
        {mutation.isPending && (
          <div className="generation-progress" role="status">
            <LoaderCircle size={20} className="spin" />
            <div>
              <strong>Подбираем ваши 10 рецептов…</strong>
              <p>Проверяем продукты, порции и калории. Это может занять пару минут.</p>
            </div>
          </div>
        )}
        {mutation.error && (
          <p className="form-error" role="alert">
            {mutation.error.message}
          </p>
        )}
        <button
          className="primary-button full-width"
          disabled={mutation.isPending || reading || (!ingredients.trim() && !photo)}
          onClick={() => mutation.mutate()}
        >
          <Sparkles size={18} />
          {mutation.isPending ? "Готовим идеи…" : "Найти 10 рецептов"}{" "}
          {!mutation.isPending && <ArrowRight size={17} />}
        </button>
        <p className="fine-print">
          Фото передаётся ИИ для распознавания и не сохраняется. Проверьте распознанные продукты и
          учитывайте аллергии.
        </p>
      </Modal>
    </>
  );
}
