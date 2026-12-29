-- Add this after the existing schema if needed
-- Make sure members.id matches auth.users.id

-- Optional: trigger to auto-create member row on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.members (id, email, full_name, slug, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    lower(replace(coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)), ' ', '-')),
    'member'
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
