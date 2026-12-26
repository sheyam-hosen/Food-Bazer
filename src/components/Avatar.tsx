type Props = {
  user: { name?: string | null; image?: string | null };
  className?: string;
};

export default function Avatar({ user, className = "h-9 w-9" }: Props) {
  if (user.image) {
    return (
      <img
        src={user.image}
        alt={user.name ?? "প্রোফাইল ছবি"}
        referrerPolicy="no-referrer"
        className={`${className} rounded-full object-cover`}
      />
    );
  }

  return (
    <div className={`${className} flex items-center justify-center rounded-full bg-green-100 font-bold text-green-700`}>
      {user.name?.charAt(0).toUpperCase() || "U"}
    </div>
  );
}