// Helper utilities to track blood requests posted by the current user on their device

const MY_REQUESTS_KEY = 'my_posted_blood_requests';
const RESOLVED_REQUESTS_KEY = 'resolved_blood_requests_history';

export interface MyRequestRecord {
  id?: string | number;
  patient_name: string;
  contact: string;
  hospital: string;
  blood_group: string;
  created_at: string;
}

export interface ResolvedHistoryRecord {
  id?: string | number;
  patient_name: string;
  blood_group: string;
  hospital: string;
  city: string;
  contact: string;
  resolved_at: string;
}

/**
 * Save a newly posted request to local device storage as "My Request"
 */
export function recordMyPostedRequest(req: {
  id?: string | number;
  patient_name: string;
  contact: string;
  hospital: string;
  blood_group: string;
}) {
  try {
    const list = getMyPostedRequests();
    const cleanPhone = (req.contact || '').replace(/[^0-9]/g, '');
    const cleanName = (req.patient_name || '').trim().toLowerCase();

    const exists = list.some(
      (item) =>
        (req.id && item.id && String(item.id) === String(req.id)) ||
        (item.contact && cleanPhone && item.contact.replace(/[^0-9]/g, '') === cleanPhone &&
         item.patient_name.toLowerCase() === cleanName)
    );

    if (!exists) {
      list.push({
        id: req.id,
        patient_name: req.patient_name,
        contact: req.contact,
        hospital: req.hospital,
        blood_group: req.blood_group,
        created_at: new Date().toISOString(),
      });
      localStorage.setItem(MY_REQUESTS_KEY, JSON.stringify(list));
    }
  } catch (e) {
    console.error('Failed to record my request:', e);
  }
}

/**
 * Get all request records posted by this user
 */
export function getMyPostedRequests(): MyRequestRecord[] {
  try {
    const data = localStorage.getItem(MY_REQUESTS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
}

/**
 * Check if a specific request belongs to the current user
 */
export function isMyRequest(req: {
  id?: string | number;
  patient_name?: string;
  contact?: string;
}): boolean {
  try {
    const list = getMyPostedRequests();
    if (!list.length) return false;

    const reqId = req.id ? String(req.id) : null;
    const reqPhone = req.contact ? req.contact.replace(/[^0-9]/g, '') : '';
    const reqName = req.patient_name ? req.patient_name.trim().toLowerCase() : '';

    return list.some((item) => {
      if (reqId && item.id && String(item.id) === reqId) return true;
      const itemPhone = item.contact ? item.contact.replace(/[^0-9]/g, '') : '';
      const itemName = item.patient_name ? item.patient_name.trim().toLowerCase() : '';
      if (reqPhone && itemPhone && reqPhone === itemPhone && reqName && itemName && reqName === itemName) {
        return true;
      }
      return false;
    });
  } catch (e) {
    return false;
  }
}

/**
 * Save request to local resolved history archive
 */
export function archiveResolvedRequest(req: {
  id?: string | number;
  patient_name: string;
  blood_group: string;
  hospital: string;
  city: string;
  contact: string;
}) {
  try {
    const history = getResolvedHistory();
    const entry: ResolvedHistoryRecord = {
      id: req.id,
      patient_name: req.patient_name,
      blood_group: req.blood_group,
      hospital: req.hospital,
      city: req.city,
      contact: req.contact,
      resolved_at: new Date().toISOString(),
    };
    history.unshift(entry);
    localStorage.setItem(RESOLVED_REQUESTS_KEY, JSON.stringify(history.slice(0, 50)));

    // Remove from active my requests
    const list = getMyPostedRequests().filter(
      (item) => !(req.id && item.id && String(item.id) === String(req.id))
    );
    localStorage.setItem(MY_REQUESTS_KEY, JSON.stringify(list));
  } catch (e) {
    console.error('Failed to archive resolved request:', e);
  }
}

/**
 * Get archive of resolved requests
 */
export function getResolvedHistory(): ResolvedHistoryRecord[] {
  try {
    const data = localStorage.getItem(RESOLVED_REQUESTS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
}

/**
 * Get IDs of globally resolved requests saved on this device
 */
export function getResolvedRequestIds(): string[] {
  try {
    const data = localStorage.getItem('resolved_request_ids_list');
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
}

export function markRequestIdAsGloballyResolved(id: string | number) {
  try {
    const ids = getResolvedRequestIds();
    const str = String(id);
    if (!ids.includes(str)) {
      ids.push(str);
      localStorage.setItem('resolved_request_ids_list', JSON.stringify(ids));
    }
  } catch (e) {
    console.error(e);
  }
}

const DELETED_VIDEOS_KEY = 'portal_deleted_video_ids';
const CUSTOM_VIDEOS_KEY = 'portal_custom_admin_videos';

/**
 * Get IDs of videos that have been permanently deleted by admin
 */
export function getDeletedVideoIds(): string[] {
  try {
    const data = localStorage.getItem(DELETED_VIDEOS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
}

/**
 * Mark a video ID as permanently deleted
 */
export function markVideoAsPermanentlyDeleted(id: string | number) {
  try {
    const ids = getDeletedVideoIds();
    const str = String(id);
    if (!ids.includes(str)) {
      ids.push(str);
      localStorage.setItem(DELETED_VIDEOS_KEY, JSON.stringify(ids));
    }
  } catch (e) {
    console.error('Failed to mark video as permanently deleted:', e);
  }
}

/**
 * Check if a video ID is permanently deleted
 */
export function isPermanentlyDeletedVideo(id: string | number | undefined): boolean {
  if (!id) return false;
  const ids = getDeletedVideoIds();
  return ids.includes(String(id));
}

/**
 * Check if an object in storage is a video guide rather than a real blood request
 */
export function isStoredVideoItem(item: any): boolean {
  if (!item) return false;
  const name = String(item.patient_name || '').toLowerCase();
  const hosp = String(item.hospital || '').toLowerCase();
  const bg = String(item.blood_group || '').toLowerCase();
  const idStr = String(item.id || '');

  return (
    name.includes('video') ||
    name.includes('ویڈیو') ||
    name.includes('guide') ||
    name.includes('گائیڈ') ||
    name.includes('prevention') ||
    name.includes('dengue') ||
    hosp.includes('گائیڈ') ||
    hosp.includes('video') ||
    hosp.includes('youtube') ||
    bg.includes('ویڈیو') ||
    bg.includes('video') ||
    bg.includes('vid_guide') ||
    idStr.startsWith('gv')
  );
}

/**
 * Purge a video completely from ALL browser storage (requests list, history, custom videos)
 * and broadcast a purge event to remove it from UI state immediately.
 */
export function purgeVideoFromAllStorage(id: string | number) {
  try {
    const idStr = String(id);
    markVideoAsPermanentlyDeleted(id);

    // 1. Remove from my_posted_blood_requests
    const myReqs = getMyPostedRequests().filter(
      (item) => String(item.id) !== idStr && !isStoredVideoItem(item)
    );
    localStorage.setItem(MY_REQUESTS_KEY, JSON.stringify(myReqs));

    // 2. Remove from resolved history
    const history = getResolvedHistory().filter(
      (item) => String(item.id) !== idStr && !isStoredVideoItem(item)
    );
    localStorage.setItem(RESOLVED_REQUESTS_KEY, JSON.stringify(history));

    // 3. Remove from custom admin videos
    try {
      const customVidsRaw = localStorage.getItem(CUSTOM_VIDEOS_KEY);
      if (customVidsRaw) {
        const customVids = JSON.parse(customVidsRaw);
        const filtered = customVids.filter((v: any) => String(v.id) !== idStr);
        localStorage.setItem(CUSTOM_VIDEOS_KEY, JSON.stringify(filtered));
      }
    } catch (e) {
      // ignore
    }

    // 4. Dispatch global event to inform all mounted components
    window.dispatchEvent(new CustomEvent('portal_video_purged', { detail: { id: idStr } }));
  } catch (e) {
    console.error('Failed to purge video from storage:', e);
  }
}

/**
 * Cleanup any video items that were mistakenly saved in blood requests storage
 */
export function cleanStorageFromVideos() {
  try {
    // Clean my_posted_blood_requests
    const myReqs = getMyPostedRequests();
    const cleanMyReqs = myReqs.filter((item) => !isStoredVideoItem(item));
    if (cleanMyReqs.length !== myReqs.length) {
      localStorage.setItem(MY_REQUESTS_KEY, JSON.stringify(cleanMyReqs));
    }

    // Clean resolved_blood_requests_history
    const history = getResolvedHistory();
    const cleanHistory = history.filter((item) => !isStoredVideoItem(item));
    if (cleanHistory.length !== history.length) {
      localStorage.setItem(RESOLVED_REQUESTS_KEY, JSON.stringify(cleanHistory));
    }
  } catch (e) {
    console.error('Error cleaning storage from videos:', e);
  }
}
