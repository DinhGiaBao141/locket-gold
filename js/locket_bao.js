// ========= ID ========= //
// Locket: Gold
// @bao
// ========= Phần cố định ========= //
if (!$response || !$response.body) {
    $done({});
} else {
    var obj;
    try {
        obj = JSON.parse($response.body);
    } catch (e) {
        obj = null;
    }

    if (obj && typeof obj === "object") {
        obj.Attention = "Chúc mừng bạn! Vui lòng không sử dụng chúng dưới mục đích thương mại!";

        var FAR_FUTURE = "9999-12-31T23:59:59Z";
        var PAST = "2024-01-01T00:00:00Z";
        var goldProduct = "locket_1600_1y";

        var subData = {
            auto_resume_date: null,
            billing_issues_detected_at: null,
            expires_date: FAR_FUTURE,
            grace_period_expires_date: null,
            is_sandbox: false,
            management_url: "https://apps.apple.com/account/subscriptions",
            original_purchase_date: PAST,
            ownership_type: "PURCHASED",
            period_type: "normal",
            purchase_date: PAST,
            refunded_at: null,
            store: "app_store",
            store_transaction_id: "2000001108724193",
            unsubscribe_detected_at: null
        };

        var entData = {
            expires_date: FAR_FUTURE,
            grace_period_expires_date: null,
            product_identifier: goldProduct,
            purchase_date: PAST
        };

        obj.request_date = obj.request_date || new Date().toISOString();
        obj.request_date_ms = obj.request_date_ms || Date.now();
        obj.subscriber = obj.subscriber || {};
        obj.subscriber.first_seen = obj.subscriber.first_seen || PAST;
        obj.subscriber.last_seen = obj.subscriber.last_seen || new Date().toISOString();
        obj.subscriber.original_app_user_id = obj.subscriber.original_app_user_id || "$RCAnonymousID:dgb141";
        obj.subscriber.other_purchases = obj.subscriber.other_purchases || {};
        obj.subscriber.non_subscriptions = obj.subscriber.non_subscriptions || {};
        obj.subscriber.subscriptions = obj.subscriber.subscriptions || {};
        obj.subscriber.entitlements = obj.subscriber.entitlements || {};

        obj.subscriber.subscriptions[goldProduct] = subData;
        obj.subscriber.entitlements["Gold"] = entData;
        obj.subscriber.entitlements["gold"] = entData;

        try {
            $done({
                body: JSON.stringify(obj)
            });
        } catch (err) {
            $done({});
        }
    } else {
        $done({});
    }
}
