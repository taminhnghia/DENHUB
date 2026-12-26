import React from 'react';
import { X, Heart, Navigation, Phone, Clock, Scale, Calendar, MapPin, ShieldCheck } from 'lucide-react';
import { formatVnd, specialtyLabel } from '../../i18n/translations';
import { GEO_UI, LAYER_LABELS } from '../../i18n/geoTranslations';
import { GeoDistanceService, RoutingProvider } from '../../services/geo/geoEngine';
import { DentalAvailabilityService } from '../../services/geo/availabilityService';
import { useDenhub } from '../../services/store';
import type { GeoDentistSummary, GeoEntity, TravelMode } from '../../types/geo';
import { Button, SafeImage } from '../ui/Primitives';

interface Clinic360DrawerProps {
  entity: GeoEntity | null;
  dentists: GeoDentistSummary[];
  distanceKm: number | null;
  origin: { lat: number; lng: number };
  travelMode: TravelMode;
  onClose: () => void;
}

export const Clinic360Drawer: React.FC<Clinic360DrawerProps> = ({
  entity,
  dentists,
  distanceKm,
  origin,
  travelMode,
  onClose,
}) => {
  const { locale, navigate, favorites, toggleFavorite, compareIds, toggleCompare, appointments } = useDenhub();
  if (!entity) return null;

  const ui = GEO_UI[locale];
  const isFav = favorites.includes(entity.id);
  const isComp = compareIds.includes(entity.id);
  const routeEst = RoutingProvider.estimate(origin.lat, origin.lng, entity.lat, entity.lng, travelMode);
  const slots = DentalAvailabilityService.getBranchSlots(appointments, entity.branchId, '2026-12-26');
  const openSlots = slots.filter((s) => s.available);

  return (
    <div className="bg-white border border-[#D6E2E4] rounded-md overflow-hidden flex flex-col">
      <div className="relative h-40 bg-[#EFF7F6]">
        <SafeImage src={entity.image} alt={entity.name} className="w-full h-full object-cover" />
        <button
          onClick={onClose}
          className="absolute top-2.5 right-2.5 p-1.5 bg-white/95 border border-[#D6E2E4] rounded-md text-[#0F2233] cursor-pointer"
          aria-label="Đóng"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-4 space-y-3.5 text-xs">
        <div>
          <p className="text-[11px] font-medium text-[#0B4F54]">
            {LAYER_LABELS[entity.category][locale]} · {entity.verified ? 'Xác minh mẫu' : entity.verificationStatus === 'pending' ? 'Chờ xác minh' : 'Chưa xác minh'}
            {entity.sponsored ? ` · ${ui.sponsoredLabel}` : ` · ${ui.organicLabel}`}
          </p>
          <h3 className="text-base font-semibold text-[#0F2233] mt-0.5 leading-snug">{entity.name}</h3>
          <p className="text-[#5D6F80] mt-1 flex items-start gap-1.5">
            <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#0B4F54]" />
            <span>{entity.address}</span>
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 p-2.5 bg-[#F7FAFA] border border-[#D6E2E4] rounded">
          <div>
            <p className="text-[11px] text-[#5D6F80]">Khoảng cách ước tính</p>
            <p className="font-mono font-semibold text-[#0F2233] tabular-nums">{GeoDistanceService.formatKm(distanceKm)}</p>
          </div>
          <div>
            <p className="text-[11px] text-[#5D6F80]">Giá tham khảo</p>
            <p className="font-mono font-semibold text-[#0B4F54] tabular-nums">
              {formatVnd(entity.indicativePriceMinVnd, locale)}+
            </p>
          </div>
          <div className="col-span-2 text-[11px] text-[#5D6F80] flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" /> {entity.openingHours} · Đánh giá mẫu {entity.rating} ({entity.reviewCount})
          </div>
          <div className="col-span-2 text-[11px] text-[#3E5163] flex items-center gap-1.5">
            <Phone className="w-3.5 h-3.5" /> {entity.phone}
          </div>
        </div>

        {/* Authoritative Shared Availability */}
        {entity.category !== 'lab' && entity.category !== 'supplier' && (
          <div>
            <p className="font-semibold text-[#0F2233] flex items-center gap-1.5 mb-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#0B4F54]" />
              {ui.availableToday} ({openSlots.length}/{slots.length} khung giờ)
            </p>
            <div className="flex flex-wrap gap-1.5">
              {slots.map((s) => (
                <button
                  key={s.time}
                  disabled={!s.available}
                  onClick={() => navigate(`/booking?branchId=${entity.branchId || 'br-01'}`)}
                  className={`px-2 py-1 rounded border font-mono text-[11px] tabular-nums ${
                    s.available
                      ? 'bg-[#EFF7F6] text-[#0B4F54] border-[#B8CDD0] hover:bg-[#0B4F54] hover:text-white cursor-pointer'
                      : 'bg-[#F7FAFA] text-[#98A2B3] border-[#E4E7EC] line-through cursor-not-allowed'
                  }`}
                >
                  {s.time}
                </button>
              ))}
            </div>
          </div>
        )}

        <div>
          <p className="font-semibold text-[#0F2233] mb-1">Chuyên khoa & tiện ích</p>
          <p className="text-[#3E5163]">{entity.specialties.map((s) => specialtyLabel(s, locale)).join(' · ')}</p>
          <p className="text-[#5D6F80] mt-1">
            {[
              entity.hasParking ? 'Đậu xe' : null,
              entity.wheelchairAccessible ? 'Xe lăn' : null,
              entity.hasPediatricServices ? 'Trẻ em' : null,
              entity.insuranceAccepted.length ? `BH: ${entity.insuranceAccepted.length}` : null,
              `Ngôn ngữ: ${entity.supportedLanguages.join('/').toUpperCase()}`,
            ]
              .filter(Boolean)
              .join(' · ')}
          </p>
        </div>

        {dentists.length > 0 && (
          <div>
            <p className="font-semibold text-[#0F2233] mb-1">Bác sĩ tại cơ sở ({dentists.length})</p>
            <div className="space-y-1">
              {dentists.slice(0, 2).map((d) => (
                <p key={d.id} className="text-[#3E5163]">
                  · {d.name} — {specialtyLabel(d.specialty, locale)}
                </p>
              ))}
            </div>
          </div>
        )}

        {entity.hasPromotion && entity.promotionTitle && (
          <p className="p-2 bg-[#EFF7F6] border border-[#D6E2E4] rounded text-[#0B4F54] inline-flex items-center gap-1.5 w-full">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" /> {entity.promotionTitle}
          </p>
        )}

        <div className="flex flex-wrap gap-2 pt-2 border-t border-[#EFF7F6]">
          <Button size="sm" className="flex-1" onClick={() => navigate(`/booking?branchId=${entity.branchId || 'br-01'}`)}>
            {ui.bookFromMap}
          </Button>
          <button
            onClick={() => toggleFavorite(entity.id)}
            className={`p-2 rounded-md border cursor-pointer ${isFav ? 'border-[#B42318] text-[#B42318]' : 'border-[#D6E2E4] text-[#5D6F80]'}`}
            aria-label="Lưu yêu thích"
          >
            <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-current' : ''}`} />
          </button>
          <button
            onClick={() => toggleCompare(entity.id)}
            className={`p-2 rounded-md border cursor-pointer ${isComp ? 'border-[#0B4F54] text-[#0B4F54] bg-[#EFF7F6]' : 'border-[#D6E2E4] text-[#5D6F80]'}`}
            aria-label="So sánh"
          >
            <Scale className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex flex-wrap gap-2 text-[11px]">
          <button onClick={() => navigate(`/clinics/${entity.slug}`)} className="text-[#0B4F54] font-semibold hover:underline cursor-pointer">
            {ui.clinic360} →
          </button>
          <a href={routeEst.externalOsmUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[#3E5163] hover:text-[#0B4F54]">
            <Navigation className="w-3 h-3" /> {ui.directionsOsm}
          </a>
          <a href={routeEst.externalGoogleUrl} target="_blank" rel="noreferrer" className="text-[#3E5163] hover:text-[#0B4F54]">
            {ui.directionsGoogle}
          </a>
        </div>
      </div>
    </div>
  );
};
