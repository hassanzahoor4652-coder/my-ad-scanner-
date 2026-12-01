import { NextResponse } from 'next/server';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const brand = searchParams.get('brand');
  const country = searchParams.get('country') || 'PK';

  if (!brand) {
    return NextResponse.json({ error: 'Brand name is required.' }, { status: 400 });
  }

  const token = process.env.META_ACCESS_TOKEN;

  // Fallback demo mode if you haven't added a token yet
  if (!token || token === 'YOUR_META_ACCESS_TOKEN_HERE') {
    return NextResponse.json(generateMockData(brand, country));
  }

  const fields = [
    'id', 'page_id', 'page_name', 'ad_delivery_start_time',
    'ad_creative_bodies', 'ad_creative_link_titles',
    'ad_creative_link_descriptions', 'publisher_platforms', 'ad_snapshot_url'
  ].join(',');

  const countryParam = country === 'ALL' ? "['ALL']" : `['${country}']`;
  const metaUrl = `https://graph.facebook.com/v19.0/ads_archive?access_token=${token}&fields=${fields}&search_terms=${encodeURIComponent(brand)}&ad_reached_countries=${countryParam}&ad_active_status=ACTIVE&limit=50`;

  try {
    const res = await fetch(metaUrl);
    const data = await res.json();

    if (data.error) {
      return NextResponse.json({ error: data.error.message }, { status: 500 });
    }

    const ads = data.data || [];
    const transcript = buildTranscript(ads, brand, country);

    return NextResponse.json({
      success: true,
      brand: brand,
      country: country,
      total: ads.length,
      ads: ads,
      transcript: transcript
    });

  } catch (err) {
    return NextResponse.json({ error: 'Network error communicating with Meta.' }, { status: 500 });
  }
}

function buildTranscript(ads, brand, country) {
  const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
  let out = `================================================================================\n`;
  out += `META AD COPY TRANSCRIPT & ANALYSIS: ${brand.toUpperCase()}\n`;
  out += `Target Country: ${country} | Date: ${timestamp}\n`;
  out += `Total Ads Found: ${ads.length}\n`;
  out += `================================================================================\n\n`;

  ads.forEach((ad, i) => {
    const bodies = (ad.ad_creative_bodies || []).join('\n\n');
    const titles = (ad.ad_creative_link_titles || []).join(' | ');
    const desc = (ad.ad_creative_link_descriptions || []).join(' | ');
    const platforms = (ad.publisher_platforms || []).join(', ');
    const date = ad.ad_delivery_start_time ? ad.ad_delivery_start_time.substring(0, 10) : 'N/A';

    out += `--- AD #${i + 1} | ID: ${ad.id} ---\n`;
    out += `Brand: ${ad.page_name || brand} | Started: ${date} | Platforms: ${platforms}\n`;
    out += `Ad Snapshot: ${ad.ad_snapshot_url || 'N/A'}\n\n`;
    out += `[HEADLINE / TITLE]:\n${titles || '[No headline found]'}\n\n`;
    out += `[PRIMARY AD COPY / BODY]:\n${bodies || '[No primary text found]'}\n\n`;
    if (desc) out += `[LINK DESCRIPTION]:\n${desc}\n\n`;
    out += `--------------------------------------------------------------------------------\n\n`;
  });

  return out;
}

function generateMockData(brand, country) {
  const mockAds = [
    {
      id: '849204918204918',
      page_name: brand,
      ad_delivery_start_time: '2026-11-20',
      publisher_platforms: ['instagram', 'facebook'],
      ad_creative_link_titles: ['Luxury 3-Piece Stitched Ensemble — Special Price'],
      ad_creative_bodies: [
        `Rooted in timeless tradition, reimagined for the festive season.\n\nCrafted on authentic pure fabric with intricate hand embroidery. Order today with complete peace of mind.\n\n✓ Complimentary Shipping across Pakistan\n✓ Cash on Delivery (COD) Available\n✓ Open-Parcel Inspection Permitted`
      ],
      ad_creative_link_descriptions: ['Limited batches available. Dispatch within 24 hours.'],
      ad_snapshot_url: 'https://facebook.com/ads/archive'
    },
    {
      id: '391820491820491',
      page_name: brand,
      ad_delivery_start_time: '2026-11-25',
      publisher_platforms: ['instagram'],
      ad_creative_link_titles: ['Flat 33% Off Flash Sale • Now Live'],
      ad_creative_bodies: [
        `Tired of synthetic quality? Experience breathable elegance crafted by generational artisans.\n\nShop the collection now before sizes run out.`
      ],
      ad_creative_link_descriptions: ['Check your parcel before payment to the rider.'],
      ad_snapshot_url: 'https://facebook.com/ads/archive'
    }
  ];

  return {
    success: true,
    isMock: true,
    brand: brand,
    country: country,
    total: mockAds.length,
    ads: mockAds,
    transcript: buildTranscript(mockAds, brand, country)
  };
}
