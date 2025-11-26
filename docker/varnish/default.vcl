vcl 4.1;

backend default {
    .host = "nginx";
    .port = "80";
}

# Allow purging from localhost and docker network
acl purge {
    "localhost";
    "127.0.0.1";
    "172.0.0.0"/8;
    "10.0.0.0"/8;
    "192.168.0.0"/16;
}

sub vcl_recv {
    # Handle PURGE requests
    if (req.method == "PURGE") {
        if (!client.ip ~ purge) {
            return (synth(405, "Not allowed."));
        }
        return (purge);
    }

    # Handle BAN requests (for cache invalidation)
    if (req.method == "BAN") {
        if (!client.ip ~ purge) {
            return (synth(405, "Not allowed."));
        }
        ban("req.url ~ " + req.url);
        return (synth(200, "Banned"));
    }

    # Don't cache POST, PUT, PATCH, DELETE
    if (req.method != "GET" && req.method != "HEAD") {
        return (pass);
    }

    # Don't cache requests with Authorization header
    if (req.http.Authorization) {
        return (pass);
    }

    # Cache API requests
    if (req.url ~ "^/api/") {
        return (hash);
    }

    return (hash);
}

sub vcl_backend_response {
    # Cache API responses for 2 minutes by default
    if (bereq.url ~ "^/api/") {
        set beresp.ttl = 120s;
        set beresp.grace = 30s;

        # Remove cookies for API responses
        unset beresp.http.Set-Cookie;
    }

    # Don't cache error responses
    if (beresp.status >= 400) {
        set beresp.uncacheable = true;
        set beresp.ttl = 0s;
    }
}

sub vcl_deliver {
    # Add cache hit/miss indicator for debugging
    if (obj.hits > 0) {
        set resp.http.X-Cache = "HIT";
        set resp.http.X-Cache-Hits = obj.hits;
    } else {
        set resp.http.X-Cache = "MISS";
    }
}

sub vcl_hash {
    hash_data(req.url);

    # Include Accept header in cache key for content negotiation
    if (req.http.Accept) {
        hash_data(req.http.Accept);
    }

    return (lookup);
}
