-- One-off fix for the live About page: the degree is in progress, not completed.
-- Run once in the Supabase SQL editor. Then open /admin and save the About page
-- (or call /api/revalidate) so the cached page refreshes.
update public.pages
set blocks = replace(
      replace(
        blocks::text,
        'He holds a bachelor''s degree in Political Science and Public Policy from the Open University of Israel',
        'He is completing a bachelor''s degree in Political Science and Public Policy at the Open University of Israel'
      ),
      'הוא בוגר תואר ראשון במדע המדינה ומדיניות ציבורית מהאוניברסיטה הפתוחה',
      'הוא לומד לתואר ראשון במדע המדינה ומדיניות ציבורית באוניברסיטה הפתוחה'
    )::jsonb,
    updated_at = now()
where key = 'about';
