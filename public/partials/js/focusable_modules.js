jQuery(document).ready(function($) {

	/**
	 * Add appropriate aria attributes to Accordion & Toggle Divi modules
	 *
	 * @divi-module  Accordion, Toggle
	 */
	$('.et_pb_toggle').each(function (index) {
		var $toggle = $(this);
		var $title = $toggle.children('.et_pb_toggle_title').first();
		var $nativeButtons = $title.children('button');
		var $button = $nativeButtons.filter('.da11y-toggle-button, .pac-da-toggle-button').first();
		var $panel = $toggle.children('.et_pb_toggle_content').first();
		var diviVersion = Number((window._da11y || {}).divi_version);
		var interactiveSelector = 'a, button, input, select, textarea, [contenteditable="true"], [role="button"], [role="link"], [tabindex]:not([tabindex="-1"])';
		if (!$title.length || !$panel.length || $nativeButtons.length > 1 || $title.is('a, input, select, textarea, [contenteditable="true"]')) {
			return;
		}
		if ($title.is('button')) {
			var $nestedTitleButton = $title.children('button.pac-da-toggle-button, button.da11y-toggle-button').first();
			if ($nestedTitleButton.length) {
				$nestedTitleButton[0].attributes && Array.prototype.slice.call($nestedTitleButton[0].attributes).forEach(function(attribute) {
					if (attribute.name.indexOf('aria-') === 0 && !$title.attr(attribute.name)) {
						$title.attr(attribute.name, attribute.value);
					}
				});
				$title.addClass($nestedTitleButton.attr('class') || '');
			$nestedTitleButton.replaceWith($nestedTitleButton.contents());
			}
			$button = $title;
			if ($button.length) {
				$button.attr('type', 'button');
			}
		}
		if (!$button.length && $nativeButtons.length) {
			$button = $nativeButtons.first().addClass('pac-da-toggle-button');
		}
		if ($button.hasClass('pac-da-toggle-button') && $button.children('button').length === 1) {
			var $vendorWrapper = $button;
			var $nestedButton = $button.children('button').first();
			var wrapperParent = $vendorWrapper[0].parentNode;
			Array.prototype.slice.call($vendorWrapper[0].attributes).forEach(function(attribute) {
				if (attribute.name === 'class') {
					$nestedButton.addClass(attribute.value);
				} else if (
					(attribute.name.indexOf('aria-') === 0 || attribute.name === 'id' || attribute.name === 'title' || attribute.name === 'style')
					&& !$nestedButton.attr(attribute.name)
				) {
					$nestedButton.attr(attribute.name, attribute.value);
				}
			});
			$nestedButton.addClass('da11y-toggle-button pac-da-toggle-button');
			if (wrapperParent) {
				while ($vendorWrapper[0].firstChild) {
					wrapperParent.insertBefore($vendorWrapper[0].firstChild, $vendorWrapper[0]);
				}
				wrapperParent.removeChild($vendorWrapper[0]);
			}
			$button = $nestedButton;
		}
		if ($button.length && $button.find(interactiveSelector).length) {
			var buttonNodes = Array.prototype.slice.call($button[0].childNodes);
			var canLiftInteractiveChildren = true;
			var firstVendorInteractiveIndex = -1;
			var lastVendorInteractiveIndex = -1;
			buttonNodes.forEach(function(node, nodeIndex) {
				var $node = $(node);
				var containsInteractiveChild = node.nodeType === 1 && ($node.is(interactiveSelector) || $node.find(interactiveSelector).length > 0);
				if (containsInteractiveChild) {
					if (node.nodeType !== 1 || !$node.is(interactiveSelector)) {
						canLiftInteractiveChildren = false;
						return;
					}
					if (firstVendorInteractiveIndex < 0) {
						firstVendorInteractiveIndex = nodeIndex;
					}
					lastVendorInteractiveIndex = nodeIndex;
				}
			});
			if (canLiftInteractiveChildren && firstVendorInteractiveIndex >= 0) {
				var leadingVendorNodes = buttonNodes.slice(0, firstVendorInteractiveIndex);
				var trailingVendorNodes = buttonNodes.slice(lastVendorInteractiveIndex + 1);
				var getVendorText = function(nodes) {
					return nodes.map(function(node) {
						return node.textContent || node.nodeValue || (node.nodeType === 1 && node.tagName === 'IMG' ? node.getAttribute('alt') || '' : '');
					}).join('');
				};
				var liftBeforeButton = !$.trim(getVendorText(leadingVendorNodes)) && $.trim(getVendorText(trailingVendorNodes));
				var vendorNodesToLift = liftBeforeButton ? buttonNodes.slice(0, lastVendorInteractiveIndex + 1) : buttonNodes.slice(firstVendorInteractiveIndex);
				var vendorButtonLabel = liftBeforeButton ? trailingVendorNodes : leadingVendorNodes;
				if ($.trim(getVendorText(vendorButtonLabel))) {
					vendorNodesToLift.forEach(function(node) {
						if (liftBeforeButton) {
							$title[0].insertBefore(node, $button[0]);
						} else {
							$title[0].appendChild(node);
						}
					});
				}
			}
		}
		var syncState = function() {
			var isExpanded = $toggle.hasClass('et_pb_toggle_open') || $toggle.hasClass('opened');
			var hasCollapsibleHandler = $toggle.closest('.tina_accordion_chardge_of').length > 0;
			var isNonCollapsibleAccordion = $toggle.hasClass('et_pb_accordion_item')
				&& (4 === diviVersion || 5 === diviVersion)
				&& $toggle.hasClass('et_pb_toggle_open')
				&& !hasCollapsibleHandler;

			var expandedValue = isExpanded ? 'true' : 'false';
			if ($button.attr('aria-expanded') !== expandedValue) {
				$button.attr('aria-expanded', expandedValue);
			}
			if (isNonCollapsibleAccordion && isExpanded) {
				if ($button.attr('aria-disabled') !== 'true') {
					$button.attr('aria-disabled', 'true');
				}
			} else if ($button.attr('aria-disabled') !== undefined) {
				$button.removeAttr('aria-disabled');
			}
		};

		if (!$button.length) {
			$button = $('<button type="button" class="da11y-toggle-button pac-da-toggle-button"></button>');
			var $interactiveChildren = $title.find(interactiveSelector);
			if ($interactiveChildren.length) {
				var titleNodes = Array.prototype.slice.call($title[0].childNodes);
				var firstInteractiveIndex = -1;
				var lastInteractiveIndex = -1;
				var hasNestedInteractiveWrapper = false;
				titleNodes.forEach(function(node, nodeIndex) {
					var $node = $(node);
					var containsInteractiveChild = node.nodeType === 1 && ($node.is(interactiveSelector) || $node.find(interactiveSelector).length > 0);
					if (containsInteractiveChild) {
						if (!$node.is(interactiveSelector)) {
							hasNestedInteractiveWrapper = true;
						}
						if (firstInteractiveIndex < 0) {
							firstInteractiveIndex = nodeIndex;
						}
						lastInteractiveIndex = nodeIndex;
					}
				});
				var leadingNodes = titleNodes.slice(0, firstInteractiveIndex);
				var trailingNodes = titleNodes.slice(lastInteractiveIndex + 1);
				var getText = function(nodes) {
					return nodes.map(function(node) {
						return node.textContent || node.nodeValue || (node.nodeType === 1 && node.tagName === 'IMG' ? node.getAttribute('alt') || '' : '');
					}).join('');
				};
				var nodesToMove = $.trim(getText(leadingNodes)) ? leadingNodes : trailingNodes;
				if (hasNestedInteractiveWrapper || firstInteractiveIndex < 0 || !$.trim(getText(nodesToMove))) {
					return;
				}
				nodesToMove.forEach(function(node) {
					$button[0].appendChild(node);
				});
				if (nodesToMove === leadingNodes) {
					$title.prepend($button);
				} else {
					$title.append($button);
				}
			} else {
				$button.append($title.contents());
				$title.append($button);
			}
			$button.css({
				background: 'transparent',
				border: 0,
				color: 'inherit',
				cursor: 'pointer',
				font: 'inherit',
				letterSpacing: 'inherit',
				padding: 0,
				textAlign: 'inherit',
				textTransform: 'inherit',
				wordSpacing: 'inherit',
				width: '100%'
			});
		}
		if ($button.length) {
			$button.attr('type', 'button');
			if (!$title.is('button')) {
				if ('button' === $title.attr('role')) {
					$title.removeAttr('role');
				}
				if ('0' === $title.attr('tabindex')) {
					$title.removeAttr('tabindex');
				}
				$title.removeAttr('aria-controls aria-expanded aria-disabled');
			}
		}
		$button.addClass('pac-da-toggle-button');

		var panelId = $panel.attr('id');
		if (!panelId) {
			panelId = 'et_pb_toggle_content_' + index;
			var uniqueSuffix = 1;
			while (document.getElementById(panelId) && document.getElementById(panelId) !== $panel[0]) {
				panelId = 'et_pb_toggle_content_' + index + '-' + uniqueSuffix;
				uniqueSuffix++;
			}
			$panel.attr('id', panelId);
		}
		$button.attr('aria-controls', panelId);

		syncState();
		if (window.MutationObserver && $toggle.length) {
			var stateObserver = new MutationObserver(syncState);
			stateObserver.observe($toggle[0], { attributes: true, attributeFilter: ['class'] });
			stateObserver.observe($button[0], { attributes: true, attributeFilter: ['aria-expanded', 'aria-disabled'] });
			if ($title.is('button')) {
				var titleObserver = new MutationObserver(function() {
					var $nestedTitleControl = $title.children('button.pac-da-toggle-button, button.da11y-toggle-button').first();
					if (!$nestedTitleControl.length) {
						return;
					}
					var nestedPanelId = $nestedTitleControl.attr('aria-controls');
					if (nestedPanelId) {
						$title.attr('aria-controls', nestedPanelId);
					}
					$title.addClass($nestedTitleControl.attr('class') || '');
					$nestedTitleControl.replaceWith($nestedTitleControl.contents());
				});
				titleObserver.observe($title[0], { childList: true });
			}
		}
	});

});
