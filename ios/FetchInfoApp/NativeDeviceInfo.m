#import "NativeDeviceInfo.h"
#import <UIKit/UIKit.h>
#import <TargetConditionals.h>

@implementation NativeDeviceInfo

RCT_EXPORT_MODULE();

RCT_REMAP_METHOD(getInfo,
                 getInfoWithResolver:(RCTPromiseResolveBlock)resolve
                 rejecter:(RCTPromiseRejectBlock)reject)
{
  UIDevice *device = UIDevice.currentDevice;
  NSBundle *bundle = NSBundle.mainBundle;
  NSFileManager *fileManager = NSFileManager.defaultManager;
  NSDictionary *attributes = [fileManager attributesOfFileSystemForPath:NSHomeDirectory() error:nil];
  NSNumber *freeSize = attributes[NSFileSystemFreeSize];
  NSNumber *totalSize = attributes[NSFileSystemSize];

  NSString *appName = [bundle objectForInfoDictionaryKey:@"CFBundleDisplayName"] ?: [bundle objectForInfoDictionaryKey:@"CFBundleName"] ?: @"FetchInfoNative";
  NSString *version = [bundle objectForInfoDictionaryKey:@"CFBundleShortVersionString"] ?: @"Unavailable";
  NSString *buildNumber = [bundle objectForInfoDictionaryKey:@"CFBundleVersion"] ?: @"Unavailable";

  NSMutableDictionary *map = [NSMutableDictionary dictionary];
  map[@"model"] = device.model ?: @"Unavailable";
  map[@"brand"] = @"Apple";
  map[@"manufacturer"] = @"Apple";
  map[@"deviceType"] = UI_USER_INTERFACE_IDIOM() == UIUserInterfaceIdiomPad ? @"Tablet" : @"Phone";
  map[@"systemName"] = device.systemName ?: @"iOS";
  map[@"systemVersion"] = device.systemVersion ?: @"Unavailable";
  map[@"appName"] = appName;
  map[@"appVersion"] = version;
  map[@"buildNumber"] = buildNumber;
  map[@"readableVersion"] = [NSString stringWithFormat:@"%@ (%@)", version, buildNumber];
  map[@"emulator"] = TARGET_OS_SIMULATOR ? @"true" : @"false";
  map[@"abis"] = @"Unavailable";
  map[@"ram"] = @"Unavailable";
  map[@"totalStorage"] = totalSize != nil ? [NSByteCountFormatter stringFromByteCount:totalSize.longLongValue countStyle:NSByteCountFormatterCountStyleFile] : @"Unavailable";
  map[@"freeStorage"] = freeSize != nil ? [NSByteCountFormatter stringFromByteCount:freeSize.longLongValue countStyle:NSByteCountFormatterCountStyleFile] : @"Unavailable";

  resolve(map);
}

@end
