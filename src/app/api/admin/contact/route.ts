import { z } from 'zod';
import { getAdminFirestore } from '@/lib/firebase/admin';
import { getAdminContactMessages } from '@/lib/contact/service';
import { apiErrorResponse, privateJson } from '@/lib/server/api';
import { requireAdminRequest } from '@/lib/server/auth';

export const runtime = 'nodejs';

export async function GET(request: Request) {
  try {
    await requireAdminRequest(request);
    const search = z.string().max(80).parse(
      new URL(request.url).searchParams.get('q') ?? '',
    );
    const dashboard = await getAdminContactMessages(getAdminFirestore(), search);
    return privateJson(dashboard);
  } catch (error) {
    return apiErrorResponse(error, 'admin-contact-read');
  }
}
