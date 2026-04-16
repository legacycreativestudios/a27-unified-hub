import { Helmet } from 'react-helmet-async';
import { createElement } from 'react';

const SITE_NAME = 'A27 Global Services';
const SITE_URL = 'https://www.a27globalservices.com';
const DEFAULT_DESCRIPTION = 'One platform for recruitment, real estate, cleaning, and interior design services.';
const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.png`;

export interface SEOProps {
    title?: string;
    description?: string;
    canonicalPath?: string;
    ogImage?: string;
    ogType?: 'website' | 'article' | 'product';
    noIndex?: boolean;
    structuredData?: Record<string, unknown> | Record<string, unknown>[];
    keywords?: string | string[];
}

/**
 * Reusable SEO hook that renders <Helmet> with all meta tags.
 * 
 * Usage:
 *   useSEO({ title: 'About Us', description: 'Learn about A27 Global Services' });
 */
export function useSEO({
    title,
    description = DEFAULT_DESCRIPTION,
    canonicalPath,
    ogImage = DEFAULT_OG_IMAGE,
    ogType = 'website',
    noIndex = false,
    structuredData,
    keywords,
}: SEOProps = {}) {
    const fullTitle = title ? `${title} — ${SITE_NAME}` : SITE_NAME;
    const canonicalUrl = canonicalPath ? `${SITE_URL}${canonicalPath}` : undefined;

    // Build all the meta/link elements as children
    const children: React.ReactNode[] = [
        createElement('title', { key: 'title' }, fullTitle),
        createElement('meta', { key: 'desc', name: 'description', content: description }),

        // Open Graph
        createElement('meta', { key: 'og:title', property: 'og:title', content: fullTitle }),
        createElement('meta', { key: 'og:description', property: 'og:description', content: description }),
        createElement('meta', { key: 'og:type', property: 'og:type', content: ogType }),
        createElement('meta', { key: 'og:site_name', property: 'og:site_name', content: SITE_NAME }),
        createElement('meta', { key: 'og:image', property: 'og:image', content: ogImage }),

        // Twitter Card
        createElement('meta', { key: 'tw:card', name: 'twitter:card', content: 'summary_large_image' }),
        createElement('meta', { key: 'tw:title', name: 'twitter:title', content: fullTitle }),
        createElement('meta', { key: 'tw:description', name: 'twitter:description', content: description }),
        createElement('meta', { key: 'tw:image', name: 'twitter:image', content: ogImage }),
    ];

    if (canonicalUrl) {
        children.push(
            createElement('link', { key: 'canonical', rel: 'canonical', href: canonicalUrl }),
            createElement('meta', { key: 'og:url', property: 'og:url', content: canonicalUrl }),
        );
    }

    if (noIndex) {
        children.push(
            createElement('meta', { key: 'robots', name: 'robots', content: 'noindex, nofollow' }),
        );
    }

    if (keywords) {
        const keywordsStr = Array.isArray(keywords) ? keywords.join(', ') : keywords;
        children.push(
            createElement('meta', { key: 'keywords', name: 'keywords', content: keywordsStr }),
        );
    }

    if (structuredData) {
        children.push(
            createElement('script', {
                key: 'jsonld',
                type: 'application/ld+json',
                dangerouslySetInnerHTML: {
                    __html: JSON.stringify(structuredData),
                },
            }),
        );
    }

    return createElement(Helmet, null, ...children);
}

// Pre-built structured data helpers
export const structuredData = {
    organization: () => ({
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: SITE_NAME,
        url: SITE_URL,
        logo: `${SITE_URL}/logo.png`,
        contactPoint: {
            '@type': 'ContactPoint',
            contactType: 'customer service',
            url: `${SITE_URL}/contact`,
        },
        sameAs: [],
    }),

    jobPosting: (job: {
        title: string;
        description: string;
        company: string;
        location?: string;
        salaryMin?: number;
        salaryMax?: number;
        salaryCurrency?: string;
        employmentType?: string;
        datePosted?: string;
        validThrough?: string;
    }) => ({
        '@context': 'https://schema.org',
        '@type': 'JobPosting',
        title: job.title,
        description: job.description,
        datePosted: job.datePosted,
        validThrough: job.validThrough,
        employmentType: job.employmentType?.toUpperCase() || 'FULL_TIME',
        hiringOrganization: {
            '@type': 'Organization',
            name: job.company,
        },
        jobLocation: job.location ? {
            '@type': 'Place',
            address: {
                '@type': 'PostalAddress',
                addressLocality: job.location,
            },
        } : undefined,
        baseSalary: (job.salaryMin || job.salaryMax) ? {
            '@type': 'MonetaryAmount',
            currency: job.salaryCurrency || 'GBP',
            value: {
                '@type': 'QuantitativeValue',
                minValue: job.salaryMin,
                maxValue: job.salaryMax,
                unitText: 'YEAR',
            },
        } : undefined,
    }),

    service: (service: { name: string; description: string; url: string }) => ({
        '@context': 'https://schema.org',
        '@type': 'Service',
        name: service.name,
        description: service.description,
        provider: {
            '@type': 'Organization',
            name: SITE_NAME,
        },
        url: service.url,
    }),

    realEstateListing: (property: {
        name: string;
        description: string;
        price?: number;
        priceCurrency?: string;
        address?: string;
        image?: string;
    }) => ({
        '@context': 'https://schema.org',
        '@type': 'RealEstateListing',
        name: property.name,
        description: property.description,
        image: property.image,
        offers: property.price ? {
            '@type': 'Offer',
            price: property.price,
            priceCurrency: property.priceCurrency || 'GBP',
        } : undefined,
        address: property.address ? {
            '@type': 'PostalAddress',
            streetAddress: property.address,
        } : undefined,
    }),

    product: (product: {
        name: string;
        description: string;
        image?: string;
        sku?: string;
        brand?: string;
        offers?: {
            price: number;
            currency: string;
            availability?: string;
        };
    }) => ({
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: product.name,
        description: product.description,
        image: product.image,
        sku: product.sku,
        brand: {
            '@type': 'Brand',
            name: product.brand || SITE_NAME,
        },
        offers: product.offers ? {
            '@type': 'Offer',
            price: product.offers.price,
            priceCurrency: product.offers.currency || 'NGN',
            availability: product.offers.availability || 'https://schema.org/InStock',
        } : undefined,
    }),

    breadcrumbList: (items: { name: string; url: string }[]) => ({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: items.map((item, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: item.name,
            item: `${SITE_URL}${item.url}`,
        })),
    }),
};

export default useSEO;
