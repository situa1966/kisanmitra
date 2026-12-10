import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY;
export const supabase = url && key ? createClient(url, key) : null;

const bucket = 'kisanmitra-media';
export const contentTables = {
  shorts: 'shorts_videos',
  farmers: 'farmer_stories',
  women: 'women_stories',
  stats: 'women_pilot_stats',
};

export const leadTables = {
  waitlist: 'waitlist_leads',
  orders: 'prebook_orders',
  creators: 'women_seller_leads',
};

export function orderedContent(kind, columns = '*') {
  return supabase.from(contentTables[kind]).select(columns)
    .order('display_order').order('created_at', { ascending: false }).order('id');
}

export function youtubeVideo(value) {
  const input = value.trim();
  const validId = /^[\w-]{11}$/;
  let id = input;
  if (!validId.test(id)) {
    try {
      const parsed = new URL(input.includes('://') ? input : `https://${input}`);
      if (!['http:', 'https:'].includes(parsed.protocol)) return null;
      const segments = parsed.pathname.split('/').filter(Boolean);
      if (parsed.hostname === 'youtu.be') id = segments[0];
      else if (['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(parsed.hostname)) {
        id = segments[0] === 'shorts' ? segments[1] : segments[0] === 'watch' ? parsed.searchParams.get('v') : null;
      } else return null;
    } catch {
      return null;
    }
    if (!id || !validId.test(id)) return null;
  }
  return {
    id,
    thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    embed: `https://www.youtube.com/embed/${id}?autoplay=1&rel=0`,
    url: `https://www.youtube.com/shorts/${id}`,
  };
}

async function compressPhoto(file) {
  const source = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = source;
    await img.decode();
    const scale = Math.min(1, 1000 / img.naturalWidth, 1800 / img.naturalHeight);
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const ctx = canvas.getContext('2d', { alpha: false });
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const jpeg = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.78));
    if (!jpeg || jpeg.size > 2 * 1024 * 1024) throw Error('The compressed photo must be under 2 MB.');
    return jpeg;
  } finally {
    URL.revokeObjectURL(source);
  }
}

export function checked({ data, error }) {
  if (error) throw error;
  return data;
}

export async function uploadPhoto(file, folder) {
  const jpeg = await compressPhoto(file);
  const path = `${folder}/${crypto.randomUUID()}.jpg`;
  const storage = supabase.storage.from(bucket);
  checked(await storage.upload(path, jpeg, { contentType: 'image/jpeg', cacheControl: '300' }));
  return { path, publicUrl: storage.getPublicUrl(path).data.publicUrl };
}

export function photoPath(photoUrl, folder) {
  return supabasePublicObjectPath(photoUrl, bucket, folder);
}

export function supabasePublicObjectPath(publicUrl, bucketName, folder) {
  if (!publicUrl) return null;
  try {
    const path = new URL(publicUrl);
    const prefix = `/storage/v1/object/public/${bucketName}/`;
    if (path.origin !== new URL(url).origin || !path.pathname.startsWith(prefix)) return null;
    const object = decodeURIComponent(path.pathname.slice(prefix.length));
    return object.startsWith(`${folder}/`) && !object.split('/').some(part => part === '..' || part === '.')
      ? object : null;
  } catch {
    return null;
  }
}

export async function removePhoto(path) {
  checked(await supabase.storage.from(bucket).remove([path]));
}
