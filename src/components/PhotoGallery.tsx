
import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { supabase } from '../lib/supabase';

type WeddingPhoto = {
  id: string;
  guest_name: string;
  storage_path: string;
  created_at: string;
};

const MAX_FILES = 10;
const MAX_FILE_SIZE = 10 * 1024 * 1024;

const ALLOWED_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/heic',
];

export default function PhotoGallery() {
  const [guestName, setGuestName] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [photos, setPhotos] = useState<WeddingPhoto[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  async function loadPhotos() {
    setLoading(true);

    const { data, error } = await supabase
      .from('wedding_photos')
      .select('id, guest_name, storage_path, created_at')
      .order('created_at', { ascending: false });

    if (error) {
      setError('Unable to load photos. Please refresh the page.');
    } else {
      setPhotos(data ?? []);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadPhotos();
  }, []);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
   const selected: File[] = Array.from(event.target.files ?? []);

    setError('');
    setMessage('');

    if (selected.length > MAX_FILES) {
      setFiles([]);
      setError('You can select a maximum of 10 photos at a time.');
      event.target.value = '';
      return;
    }

    const invalidFile = selected.find(
      (file) =>
        !ALLOWED_TYPES.includes(file.type) ||
        file.size > MAX_FILE_SIZE
    );

    if (invalidFile) {
      setFiles([]);
      setError(
        'Please select JPEG, PNG, WEBP or HEIC photos. Each photo must be 10 MB or smaller.'
      );
      event.target.value = '';
      return;
    }

    setFiles(selected);
  }

  async function handleUpload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedName = guestName.trim();

    setError('');
    setMessage('');

    if (!trimmedName || trimmedName.length > 80) {
      setError('Please enter your name (up to 80 characters).');
      return;
    }

    if (files.length === 0) {
      setError('Please select at least one photo.');
      return;
    }

    setUploading(true);

    let uploadedCount = 0;

    try {
      for (const file of files) {
        const safeFileName = file.name
          .replace(/[^a-zA-Z0-9._-]/g, '-')
          .slice(-100);

        const storagePath = `uploads/${crypto.randomUUID()}-${safeFileName}`;

        const { error: uploadError } = await supabase.storage
          .from('wedding-photos')
          .upload(storagePath, file, {
            upsert: false,
            contentType: file.type,
          });

        if (uploadError) {
          throw new Error(uploadError.message);
        }

        const { error: insertError } = await supabase
          .from('wedding_photos')
          .insert({
            guest_name: trimmedName,
            storage_path: storagePath,
          });

        if (insertError) {
          await supabase.storage
            .from('wedding-photos')
            .remove([storagePath]);

          throw new Error(insertError.message);
        }

        uploadedCount++;
      }

      setMessage(
        `Thank you, ${trimmedName}! Your ${uploadedCount} photo${uploadedCount === 1 ? '' : 's'} ${uploadedCount === 1 ? 'has' : 'have'} been uploaded.`
      );

      setGuestName('');
      setFiles([]);

      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

      await loadPhotos();
    } catch (uploadError) {
      const detail =
        uploadError instanceof Error
          ? uploadError.message
          : 'Please try again.';

      setError(
        uploadedCount > 0
          ? `${uploadedCount} photo(s) uploaded successfully. The next photo could not be uploaded. ${detail}`
          : `Your photos could not be uploaded. ${detail}`
      );

      if (uploadedCount > 0) {
        await loadPhotos();
      }
    } finally {
      setUploading(false);
    }
  }

  return (
    <section
      id="photos"
      className="w-full bg-base px-6 py-20 md:px-12 lg:px-20"
    >
      <div className="mx-auto max-w-6xl">
        <div className="mb-12 text-center">
          <p className="mb-3 font-sans text-xs uppercase tracking-[0.3em] text-primary/60">
            Maiza & Marc
          </p>

          <h2 className="font-serif text-4xl text-primary md:text-5xl">
            Wedding Photos
          </h2>

          <p className="mx-auto mt-5 max-w-xl font-sans text-sm leading-7 text-primary/70">
            Help us capture the memories! Share your favourite
            moments from our special day and browse photos
            shared by our guests.
          </p>
        </div>

        <form
          onSubmit={handleUpload}
          className="mx-auto mb-16 max-w-2xl border border-border-color p-6 md:p-10"
        >
          <h3 className="mb-2 font-serif text-2xl text-primary">
            Share Your Photos
          </h3>

          <p className="mb-6 font-sans text-sm text-primary/65">
            Enter your name and choose up to 10 photos at a time.
            You can return and upload more whenever you like.
          </p>

          <label className="mb-2 block font-sans text-sm text-primary">
            Your name
          </label>

          <input
            type="text"
            value={guestName}
            onChange={(event) => setGuestName(event.target.value)}
            maxLength={80}
            placeholder="Enter your name"
            className="mb-6 w-full border border-border-color bg-transparent px-4 py-3 font-sans text-sm text-primary outline-none focus:border-primary"
            required
          />

          <label className="mb-2 block font-sans text-sm text-primary">
            Choose your photos
          </label>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/heic"
            multiple
            onChange={handleFileChange}
            className="w-full font-sans text-sm text-primary file:mr-4 file:border-0 file:bg-primary file:px-4 file:py-3 file:font-sans file:text-sm file:text-white"
          />

          <p className="mt-3 font-sans text-xs text-primary/55">
            Maximum 10 photos per upload, 10 MB per photo.
            JPEG, PNG, WEBP and HEIC accepted.
          </p>

          {files.length > 0 && (
            <p className="mt-3 font-sans text-sm text-primary">
              {files.length} photo(s) selected.
            </p>
          )}

          {error && (
            <p className="mt-4 font-sans text-sm text-red-700">
              {error}
            </p>
          )}

          {message && (
            <p className="mt-4 font-sans text-sm text-primary">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={uploading}
            className="mt-7 w-full bg-primary px-6 py-4 font-sans text-xs uppercase tracking-[0.2em] text-white transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {uploading ? 'Uploading Photos...' : 'Upload Photos'}
          </button>
        </form>

        <div>
          <div className="mb-8 text-center">
            <h3 className="font-serif text-3xl text-primary">
              Memories From Our Guests
            </h3>
          </div>

          {loading ? (
            <p className="py-10 text-center font-sans text-sm text-primary/60">
              Loading photos...
            </p>
          ) : photos.length === 0 ? (
            <p className="py-10 text-center font-sans text-sm text-primary/60">
              No photos have been shared yet. Be the first!
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
              {photos.map((photo) => {
                const { data } = supabase.storage
                  .from('wedding-photos')
                  .getPublicUrl(photo.storage_path);

                return (
                  <div key={photo.id} className="min-w-0">
                    <img
                      src={data.publicUrl}
                      alt={`Photo shared by ${photo.guest_name}`}
                      loading="lazy"
                      className="aspect-square w-full bg-primary/5 object-cover"
                    />

                    <p className="mt-3 text-center font-sans text-xs tracking-wide text-primary/70">
                      Shared by {photo.guest_name}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
