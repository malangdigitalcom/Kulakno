import { createServerClient } from '@supabase/ssr';
import { NextResponse } from 'next/server';
import { bacaKonfigurasiSupabase } from './lib/supabase/publik';

export async function proxy(request) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const { url, key } = bacaKonfigurasiSupabase();
  const { pathname } = request.nextUrl;
  const isLoginRoute = pathname === '/admin/login';

  if (!url || !key) {
    if (pathname.startsWith('/admin') && !isLoginRoute) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = '/admin/login';
      loginUrl.searchParams.set('pesan', 'belum_siap');
      return NextResponse.redirect(loginUrl);
    }
    return response;
  }

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({
          request: {
            headers: request.headers,
          },
        });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && pathname.startsWith('/admin') && !isLoginRoute) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = '/admin/login';
    loginUrl.searchParams.set('pesan', 'sesi_berakhir');
    return NextResponse.redirect(loginUrl);
  }

  if (user && isLoginRoute) {
    const dashUrl = request.nextUrl.clone();
    dashUrl.pathname = '/admin';
    dashUrl.search = '';
    return NextResponse.redirect(dashUrl);
  }

  return response;
}

export const config = {
  matcher: ['/admin/:path*'],
};
