jQuery(function($) {
	var selector = '.et-cart-info, .et_pb_menu__icon.et_pb_menu__cart-button';
	var viewCart = ((window._da11y || {}).control_labels || {}).view_cart || 'View cart';
	var observed = new WeakSet();

	function updateLabel(control) {
		var current = control.getAttribute('aria-label');
		if (control.getAttribute('aria-labelledby') || (current && current !== control.getAttribute('data-da11y-cart-label'))) {
			return;
		}
		var text = control.textContent.trim().replace(/\s+/g, ' ');
		var action = control.getAttribute('title') || viewCart;
		var label = text && text !== action ? action + ', ' + text : action;
		control.setAttribute('data-da11y-cart-label', label);
		control.setAttribute('aria-label', label);
	}

	function refreshCartLabels() {
		$(selector).each(function() {
			var control = this;
			updateLabel(control);
			if (!observed.has(control)) {
				observed.add(control);
				new MutationObserver(function() { updateLabel(control); }).observe(control, {
					childList: true,
					characterData: true,
					subtree: true
				});
			}
		});
	}

	refreshCartLabels();
	$(document.body).on('added_to_cart removed_from_cart wc_fragments_loaded wc_fragments_refreshed updated_wc_div', refreshCartLabels);
});
