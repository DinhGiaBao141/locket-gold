try {
        var sections = JSON.parse(obj.entries.overlay_items);
        sections.forEach(function (sec) {
            (sec.items || []).forEach(function (item) {
                if (item.caption && item.caption.text && item.caption.text.length > 24) {
                    item.caption.max_lines = 2;
                }
            });
        });
        obj.entries.overlay_items = JSON.stringify(sections);
    } catch (e) {}
