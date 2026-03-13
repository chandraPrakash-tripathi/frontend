export default function Section({
  title,
  description,
  children,
}: {
  title: string
  description?: string
  children: React.ReactNode
}) {
  return (
    <div className="bg-[#1a1d27] border border-gray-800 rounded-2xl p-6">
      <div className="mb-5">
        <h3 className="text-white font-semibold text-base">{title}</h3>
        {description && (
          <p className="text-gray-500 text-sm mt-0.5">{description}</p>
        )}
      </div>
      {children}
    </div>
  )
}