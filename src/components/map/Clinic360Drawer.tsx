import React from 'react';
import { X, Heart, Navigation, Phone, Clock, Scale, Calendar, MapPin, ShieldCheck, Share2 } from 'lucide-react';
import { formatVnd, specialtyLabel } from '../../i18n/translations';
import { GEO_EXTENDED_UI, GEO_UI, LAYER_LABELS } from '../../i18n/geoTranslations';
import { GeoDistanceService, RoutingProvider } from '../../services/geo/geoEngine';
import { DentalAvailabilityService, getTodayVietnamDate } from '../../services/geo/availabilityService';
import { useDenhub } from '../../services/store';
import type { GeoDentistSummary, GeoEntity, TravelMode } from '../../types/geo';
import { Button, SafeImage } from '../ui/Primitives';

interface Clinic360DrawerProps {
  entity: GeoEntity | null;
  dentists: GeoDentistSummary[];
  distanceKm: number | null;
  origin: { lat: number; lng: number };
  travelMode: TravelMode;
  selectedDate?: string;
  onClose: () => void;
}

export const Clinic360Drawer: React.FC<Clinic360DrawerProps> = ({
  entity,
  dentists,
  distanceKm,
  origin,
  travelMode,
  selectedDate,
  onClose,
}) => {
  const { locale, navigate, favorites, toggleFavorite, compareIds, toggleCompare, appointments, pushToast } = useDenhub();
  if (!entity) return null;

  const ui = GEO_UI[locale];
  const ext = GEO_EXTENDED_UI[locale];
  const effectiveDate = selectedDate || getTodayVietnamDate();
  const isFav = favorites.includes(entity.id);
  const isComp = compareIds.includes(entity.id);
  const routeEst = RoutingProvider.estimate(origin.lat, origin.lng, entity.lat, entity.lng, travelMode);
  const canShowSlots =
    entity.category !== 'lab' &&
    entity.category !== 'supplier' &&
    (entity.isDemo || entity.availabilityKnown === true);
  const slots = canShowSlots
    ? DentalAvailabilityService.getBranchSlots(appointments, entity.branchId, effectiveDate)
    : [];
  const openSlots = slots.filter((s) => s.available);

  const verificationLabel = entity.verified
    ? entity.isDemo
      ? ext.verifiedDemo
      : ext.verifiedPublic
    : entity.verificationStatus === 'pending'
    ? ext.pendingVerify
    : ext.unverified;

  const sourceLabel =
    entity.dataSource === 'osm_public'
      ? ext.sourceOsm
      : entity.dataSource === 'supabase_branch'
      ? ext.sourceBranch
      : entity.dataSource === 'self_registered'
      ? ext.sourceSelf
      : entity.dataSource === 'admin_verified'
      ? ext.sourceAdmin
      : ext.sourceDemo;

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/clinics/${entity.slug}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: entity.name, text: entity.address, url: shareUrl });
        return;
      }
      await navigator.clipboard.writeText(shareUrl);
      pushToast(ext.shareCopied, 'ok');
    } catch {
      pushToast(ext.shareCopied, 'info');
    }
  };

  return (
    <div className="bg-white border border-[#D6E2E4] rounded-md overflow-hidden flex flex-col">
      <div className="relative h-36 bg-[#EFF7F6]">
        {entity.image ? (
          <SafeImage src={entity.image} alt={entity.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-xs text-[#5D6F80]">
            {LAYER_LABELS[entity.category][locale]}
          </div>
        )}
        <button
          onClick={onClose}
          className="absolute top-2.5 right-2.5 p-1.5 bg-white/95 border border-[#D6E2E4] rounded-md text-[#0F2233] cursor-pointer"
          aria-label={ext.closeLabel}
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-4 space-y-3 text-xs">
        <div>
          <p className="text-[11px] font-medium text-[#0B4F54]">
            {LAYER_LABELS[entity.category][locale]} · {verificationLabel} · {sourceLabel}
          </p>
          <h3 className="text-base font-semibold text-[#0F2233] mt-0.5 leading-snug">{entity.name}</h3>
          <p className="text-[#5D6F80] mt-1 flex items-start gap-1.5">
            <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#0B4F54]" />
            <span>{entity.address}</span>
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 p-2.5 bg-[#F7FAFA] border border-[#D6E2E4] rounded">
          <div>
            <p className="text-[11px] text-[#5D6F80]">{ext.distanceLabel}</p>
            <p className="font-mono font-semibold text-[#0F2233] tabular-nums">{GeoDistanceService.formatKm(distanceKm)}</p>
          </div>
          <div>
            <p className="text-[11px] text-[#5D6F80]">{ext.priceLabel}</p>
            <p className="font-mono font-semibold text-[#0B4F54] tabular-nums">
              {entity.indicativePriceMinVnd > 0 ? `${formatVnd(entity.indicativePriceMinVnd, locale)}+` : '—'}
            </p>
          </div>
          <div className="col-span-2 text-[11px] text-[#5D6F80] flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 shrink-0" />
            <span>
              {entity.openingHours || ext.noHoursData}
              {entity.rating > 0 ? ` · ${entity.rating} (${entity.reviewCount})` : ''}
            </span>
          </div>
          {entity.phone && (
            <div className="col-span-2 text-[11px] text-[#3E5163] flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 shrink-0" />
              <a href={`tel:${entity.phone.replace(/\s+/g, '')}`} className="hover:text-[#0B4F54]">
                {entity.phone}
              </a>
            </div>
          )}
        </div>

        {entity.category !== 'lab' && entity.category !== 'supplier' && (
          <div>
            <p className="font-semibold text-[#0F2233] flex items-center gap-1.5 mb-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#0B4F54]" />
              {canShowSlots
                ? `${ui.availableToday} (${effectiveDate}: ${openSlots.length}/${slots.length})`
                : ext.availabilityUnknown}
            </p>
            {canShowSlots && (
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
            )}
          </div>
        )}

        {entity.specialties.length > 0 && (
          <div>
            <p className="font-semibold text-[#0F2233] mb-1">{ext.specialtiesLabel}</p>
            <p className="text-[#3E5163]">{entity.specialties.map((s) => specialtyLabel(s, locale)).join(' · ')}</p>
          </div>
        )}

        {dentists.length > 0 && (
          <div>
            <p className="font-semibold text-[#0F2233] mb-1">
              {ext.dentistsLabel} ({dentists.length})
            </p>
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
            aria-label={ext.shareBtn}
          >
            <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-current' : ''}`} />
          </button>
          <button
            onClick={() => toggleCompare(entity.id)}
            className={`p-2 rounded-md border cursor-pointer ${isComp ? 'border-[#0B4F54] text-[#0B4F54] bg-[#EFF7F6]' : 'border-[#D6E2E4] text-[#5D6F80]'}`}
            aria-label={ext.compareBtn}
          >
            <Scale className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => void handleShare()}
            className="p-2 rounded-md border border-[#D6E2E4] text-[#5D6F80] hover:text-[#0B4F54] cursor-pointer"
            aria-label={ext.shareBtn}
          >
            <Share2 className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex flex-wrap gap-3 text-[11px]">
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
        {entity.sourceAttribution && (
          <p className="text-[10px] text-[#5D6F80]">{entity.sourceAttribution}</p>
        )}
      </div>
    </div>
  );
};
