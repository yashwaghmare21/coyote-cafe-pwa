export default function ShopLoading() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center bg-[#F8F5F2]">
      <div className="text-center space-y-3">
        <div className="w-10 h-10 border-4 border-[#C68E56] border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-sm text-[#7A6C65] font-medium">Loading Coyote Café...</p>
      </div>
    </div>
  );
}
